import { NextResponse } from "next/server";
import { jsonError, requireUuid, toErrorResponse } from "@/server/http/errors";
import { isDatabaseConfigured } from "@/server/db";
import { getAnalysisById } from "@/server/db/repositories/analysis-repo";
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
    requireUuid(id, "analysis ID");
    const analysis = await getAnalysisById({
      sessionId: session.sessionId,
      analysisId: id,
    });
    if (!analysis) {
      return jsonError("NOT_FOUND", 404, "Analysis not found.");
    }
    const res = NextResponse.json({ data: analysis });
    attachSessionCookie(res, session);
    return res;
  } catch (err) {
    return toErrorResponse(err);
  }
}
