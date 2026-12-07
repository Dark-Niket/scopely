import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { MAX_REQUEST_LENGTH, MIN_REQUEST_LENGTH } from "@/lib/validation";
import { jsonError, toErrorResponse } from "@/server/http/errors";
import { logEvent } from "@/server/security/logger";
import { checkRateLimit } from "@/server/security/rate-limit";
import {
  attachSessionCookie,
  getOrCreateSession,
} from "@/server/security/session";
import { orchestrateAnalysis } from "@/server/services/analysis-orchestrator";

export const dynamic = "force-dynamic";

const createAnalysisBodySchema = z.object({
  request: z
    .string()
    .trim()
    .min(
      MIN_REQUEST_LENGTH,
      `Add at least ${MIN_REQUEST_LENGTH} characters so Scopely has enough context.`,
    )
    .max(
      MAX_REQUEST_LENGTH,
      `Requests are limited to ${MAX_REQUEST_LENGTH.toLocaleString("en-US")} characters.`,
    ),
  projectTitle: z.string().trim().min(1).max(200).optional(),
  forceRefresh: z.boolean().optional().default(false),
});

export async function POST(req: Request): Promise<NextResponse> {
  const requestId = randomUUID();
  const started = Date.now();
  const session = await getOrCreateSession();

  const rate = checkRateLimit(`analyses:${session.sessionId}`, 10, 60_000);
  if (!rate.allowed) {
    logEvent({
      level: "warn",
      event: "rate_limited",
      requestId,
      route: "/api/v1/analyses",
      status: 429,
    });
    return jsonError(
      "RATE_LIMITED",
      429,
      "Too many analysis requests. Please wait a moment and try again.",
      undefined,
      { "Retry-After": String(rate.retryAfterSeconds) },
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return jsonError("VALIDATION_ERROR", 400, "Invalid JSON request body.");
  }

  const parsed = createAnalysisBodySchema.safeParse(rawBody);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return jsonError(
      "VALIDATION_ERROR",
      400,
      first?.message ?? "Invalid analysis request payload.",
    );
  }

  try {
    const outcome = await orchestrateAnalysis({
      sessionId: session.sessionId,
      rawRequest: parsed.data.request,
      projectTitle: parsed.data.projectTitle,
      forceRefresh: parsed.data.forceRefresh,
      signal: req.signal,
    });

    const status = outcome.cached ? 200 : 201;
    const response = NextResponse.json({ data: outcome.analysis }, { status });
    attachSessionCookie(response, session);

    logEvent({
      level: "info",
      event: "analysis_completed",
      requestId,
      route: "/api/v1/analyses",
      status,
      durationMs: Date.now() - started,
      meta: {
        cached: outcome.cached,
        persisted: outcome.persisted,
        rejectedFindingCount: outcome.rejectedFindingCount,
        engine: outcome.analysis.engine,
      },
    });

    return response;
  } catch (err) {
    const errorResponse = toErrorResponse(err);
    attachSessionCookie(errorResponse, session);
    logEvent({
      level: "error",
      event: "analysis_failed",
      requestId,
      route: "/api/v1/analyses",
      status: errorResponse.status,
      durationMs: Date.now() - started,
    });
    return errorResponse;
  }
}
