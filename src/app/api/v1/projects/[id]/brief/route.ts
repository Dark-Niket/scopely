import { NextResponse } from "next/server";
import { z } from "zod";
import { BRIEF_FIELD_IDS } from "@/types/analysis";
import { jsonError, requireUuid, toErrorResponse } from "@/server/http/errors";
import { isDatabaseConfigured } from "@/server/db";
import {
  getProjectWithLatestAnalysis,
  updateProjectBrief,
} from "@/server/db/repositories/project-repo";
import {
  attachSessionCookie,
  getOrCreateSession,
} from "@/server/security/session";

export const dynamic = "force-dynamic";

const briefFieldsPatchSchema = z.record(
  z.enum(BRIEF_FIELD_IDS),
  z.string().max(4000),
);

const patchBriefSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  fields: briefFieldsPatchSchema.optional(),
});

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  const session = await getOrCreateSession();
  const { id } = await context.params;

  if (!isDatabaseConfigured()) {
    return jsonError(
      "SERVICE_UNAVAILABLE",
      503,
      "Persistent database storage is not configured.",
    );
  }

  try {
    requireUuid(id, "project ID");
    const data = await getProjectWithLatestAnalysis({
      sessionId: session.sessionId,
      projectId: id,
    });
    if (!data || !data.analysis) {
      return jsonError("NOT_FOUND", 404, "Project brief not found.");
    }
    const res = NextResponse.json({
      data: {
        title: data.analysis.projectTitle,
        fields: data.analysis.brief,
      },
    });
    attachSessionCookie(res, session);
    return res;
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  const session = await getOrCreateSession();
  const { id } = await context.params;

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

  const parsed = patchBriefSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      "VALIDATION_ERROR",
      400,
      parsed.error.issues[0]?.message ?? "Invalid brief update payload.",
    );
  }

  try {
    requireUuid(id, "project ID");
    const updated = await updateProjectBrief({
      sessionId: session.sessionId,
      projectId: id,
      title: parsed.data.title,
      fields: parsed.data.fields,
    });
    if (!updated) {
      return jsonError("NOT_FOUND", 404, "Project brief not found.");
    }
    const res = NextResponse.json({ data: updated });
    attachSessionCookie(res, session);
    return res;
  } catch (err) {
    return toErrorResponse(err);
  }
}
