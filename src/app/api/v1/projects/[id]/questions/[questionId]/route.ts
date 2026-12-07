import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, requireUuid, toErrorResponse } from "@/server/http/errors";
import { isDatabaseConfigured } from "@/server/db";
import { updateQuestionReview } from "@/server/db/repositories/project-repo";
import {
  attachSessionCookie,
  getOrCreateSession,
} from "@/server/security/session";

export const dynamic = "force-dynamic";

const patchQuestionSchema = z.object({
  reviewStatus: z.enum(["open", "sent", "resolved", "dismissed"]),
  clientAnswer: z.string().max(2000).nullable().optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string; questionId: string }> },
): Promise<NextResponse> {
  const session = await getOrCreateSession();
  const { id, questionId } = await context.params;

  if (!isDatabaseConfigured()) {
    return jsonError(
      "SERVICE_UNAVAILABLE",
      503,
      "Persistent database storage is not configured.",
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("VALIDATION_ERROR", 400, "Invalid JSON request body.");
  }

  const parsed = patchQuestionSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      "VALIDATION_ERROR",
      400,
      parsed.error.issues[0]?.message ?? "Invalid question update payload.",
    );
  }

  try {
    requireUuid(id, "project ID");
    const updated = await updateQuestionReview({
      sessionId: session.sessionId,
      projectId: id,
      questionId,
      reviewStatus: parsed.data.reviewStatus,
      clientAnswer: parsed.data.clientAnswer,
    });
    if (!updated) {
      return jsonError("NOT_FOUND", 404, "Question or project not found.");
    }
    const res = NextResponse.json({ data: { updated: true } });
    attachSessionCookie(res, session);
    return res;
  } catch (err) {
    return toErrorResponse(err);
  }
}
