import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, requireUuid, toErrorResponse } from "@/server/http/errors";
import { isDatabaseConfigured } from "@/server/db";
import { updateDeliverableCompletion } from "@/server/db/repositories/project-repo";
import {
  attachSessionCookie,
  getOrCreateSession,
} from "@/server/security/session";

export const dynamic = "force-dynamic";

const patchDeliverableSchema = z.object({
  isCompleted: z.boolean(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string; deliverableId: string }> },
): Promise<NextResponse> {
  const session = await getOrCreateSession();
  const { id, deliverableId } = await context.params;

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

  const parsed = patchDeliverableSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      "VALIDATION_ERROR",
      400,
      parsed.error.issues[0]?.message ?? "Invalid deliverable update payload.",
    );
  }

  try {
    requireUuid(id, "project ID");
    const updated = await updateDeliverableCompletion({
      sessionId: session.sessionId,
      projectId: id,
      deliverableId,
      isCompleted: parsed.data.isCompleted,
    });
    if (!updated) {
      return jsonError("NOT_FOUND", 404, "Deliverable or project not found.");
    }
    const res = NextResponse.json({ data: { updated: true } });
    attachSessionCookie(res, session);
    return res;
  } catch (err) {
    return toErrorResponse(err);
  }
}
