import "server-only";

import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import { getServerEnv } from "@/server/config/env";

export const SESSION_COOKIE_NAME = "scopely_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days

function signSessionId(id: string, secret: string): string {
  const sig = createHmac("sha256", secret).update(id).digest("hex");
  return `${id}.${sig}`;
}

function verifySignedSession(raw: string, secret: string): string | null {
  const dot = raw.indexOf(".");
  if (dot <= 0) return null;
  const id = raw.slice(0, dot);
  const sig = raw.slice(dot + 1);
  if (!id || !sig) return null;

  const expected = createHmac("sha256", secret).update(id).digest("hex");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return null;
  }
  return id;
}

export interface SessionContext {
  sessionId: string;
  isNew: boolean;
}

export async function getOrCreateSession(): Promise<SessionContext> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const { sessionSecret } = getServerEnv();

  if (raw) {
    if (sessionSecret) {
      const verified = verifySignedSession(raw, sessionSecret);
      if (verified) return { sessionId: verified, isNew: false };
    } else if (/^[0-9a-f-]{36}$/i.test(raw)) {
      return { sessionId: raw, isNew: false };
    }
  }

  return { sessionId: randomUUID(), isNew: true };
}

export function attachSessionCookie(
  response: NextResponse,
  session: SessionContext,
): void {
  if (!session.isNew) return;
  const { sessionSecret } = getServerEnv();
  const value = sessionSecret
    ? signSessionId(session.sessionId, sessionSecret)
    : session.sessionId;

  response.cookies.set(SESSION_COOKIE_NAME, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}
