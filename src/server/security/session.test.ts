import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const cookieValues = new Map<string, string>();

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({
    get: (name: string) =>
      cookieValues.has(name) ? { value: cookieValues.get(name)! } : undefined,
  })),
  headers: vi.fn(async () => ({
    get: () => null,
  })),
}));

import { NextResponse } from "next/server";
import {
  attachSessionCookie,
  getOrCreateSession,
  SESSION_COOKIE_NAME,
} from "./session";

describe("session cookie security", () => {
  it("rejects unsigned raw UUID cookies even when SESSION_SECRET is unset", async () => {
    delete process.env.SESSION_SECRET;
    const forgedUuid = "11111111-1111-4111-8111-111111111111";
    cookieValues.set(SESSION_COOKIE_NAME, forgedUuid);

    const session = await getOrCreateSession();
    expect(session.isNew).toBe(true);
    expect(session.sessionId).not.toBe(forgedUuid);
  });

  it("issues an HMAC-signed cookie and verifies it on subsequent requests", async () => {
    process.env.SESSION_SECRET = "test-secret-key-at-least-32-chars-long";
    cookieValues.clear();

    const created = await getOrCreateSession();
    expect(created.isNew).toBe(true);

    const res = NextResponse.json({ ok: true });
    attachSessionCookie(res, created);
    const cookie = res.cookies.get(SESSION_COOKIE_NAME);
    expect(cookie?.value).toContain(".");

    cookieValues.set(SESSION_COOKIE_NAME, cookie!.value);
    const verified = await getOrCreateSession();
    expect(verified.isNew).toBe(false);
    expect(verified.sessionId).toBe(created.sessionId);
  });
});
