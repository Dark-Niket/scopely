import { beforeEach, describe, expect, it } from "vitest";
import { checkRateLimit, resetRateLimits } from "./rate-limit";

describe("checkRateLimit", () => {
  beforeEach(() => {
    resetRateLimits();
  });

  it("allows requests within the window limit", () => {
    const t0 = 1_000_000;
    expect(checkRateLimit("s1", 2, 60_000, t0)).toEqual({
      allowed: true,
      remaining: 1,
      retryAfterSeconds: 0,
    });
    expect(checkRateLimit("s1", 2, 60_000, t0 + 100)).toEqual({
      allowed: true,
      remaining: 0,
      retryAfterSeconds: 0,
    });
  });

  it("blocks requests exceeding the limit and computes retryAfterSeconds", () => {
    const t0 = 1_000_000;
    checkRateLimit("s1", 1, 60_000, t0);
    const blocked = checkRateLimit("s1", 1, 60_000, t0 + 5_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterSeconds).toBe(55);
  });

  it("resets capacity after the window expires", () => {
    const t0 = 1_000_000;
    checkRateLimit("s1", 1, 10_000, t0);
    const after = checkRateLimit("s1", 1, 10_000, t0 + 10_001);
    expect(after.allowed).toBe(true);
  });
});
