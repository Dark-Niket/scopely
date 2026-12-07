import { NextResponse } from "next/server";
import { jsonError, requireUuid, toErrorResponse } from "@/server/http/errors";
import { isDatabaseConfigured } from "@/server/db";
import { getProjectWithLatestAnalysis } from "@/server/db/repositories/project-repo";
import {
  attachSessionCookie,
  getOrCreateSession,
} from "@/server/security/session";

export const dynamic = "force-dynamic";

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
      return jsonError("NOT_FOUND", 404, "Project questions not found.");
    }
    const res = NextResponse.json({ data: data.analysis.questions });
    attachSessionCookie(res, session);
    return res;
  } catch (err) {
    return toErrorResponse(err);
  }
}
