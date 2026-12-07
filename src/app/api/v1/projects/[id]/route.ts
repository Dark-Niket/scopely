import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, requireUuid, toErrorResponse } from "@/server/http/errors";
import { isDatabaseConfigured } from "@/server/db";
import {
  deleteProjectForSession,
  getProjectWithLatestAnalysis,
  updateProjectOrFinding,
} from "@/server/db/repositories/project-repo";
import {
  attachSessionCookie,
  getOrCreateSession,
} from "@/server/security/session";

export const dynamic = "force-dynamic";

const patchProjectSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  status: z.enum(["draft", "in_review", "clarified", "archived"]).optional(),
  findingId: z.string().trim().min(1).max(64).optional(),
  statement: z.string().trim().min(1).max(1000).optional(),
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
    if (!data) {
      return jsonError("NOT_FOUND", 404, "Project not found.");
    }
    const res = NextResponse.json({ data });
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

  const parsed = patchProjectSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      "VALIDATION_ERROR",
      400,
      parsed.error.issues[0]?.message ?? "Invalid project update payload.",
    );
  }

  try {
    requireUuid(id, "project ID");
    const updated = await updateProjectOrFinding({
      sessionId: session.sessionId,
      projectId: id,
      ...parsed.data,
    });
    if (!updated) {
      return jsonError("NOT_FOUND", 404, "Project not found.");
    }
    const res = NextResponse.json({ data: { updated: true } });
    attachSessionCookie(res, session);
    return res;
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function DELETE(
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
    const deleted = await deleteProjectForSession({
      sessionId: session.sessionId,
      projectId: id,
    });
    if (!deleted) {
      return jsonError("NOT_FOUND", 404, "Project not found.");
    }
    const res = NextResponse.json({ data: { deleted: true } });
    attachSessionCookie(res, session);
    return res;
  } catch (err) {
    return toErrorResponse(err);
  }
}
