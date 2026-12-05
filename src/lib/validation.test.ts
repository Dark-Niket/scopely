import { describe, expect, it } from "vitest";
import {
  MAX_REQUEST_LENGTH,
  MIN_REQUEST_LENGTH,
  validateRequest,
} from "@/lib/validation";

describe("validateRequest", () => {
  it("rejects empty and whitespace-only input", () => {
    expect(validateRequest("").ok).toBe(false);
    expect(validateRequest("    \n\t ").ok).toBe(false);
  });

  it("rejects one character below the minimum", () => {
    const result = validateRequest("a".repeat(MIN_REQUEST_LENGTH - 1));
    expect(result.ok).toBe(false);
    expect(result.error).toContain(String(MIN_REQUEST_LENGTH));
  });

  it("accepts exactly the minimum length", () => {
    const result = validateRequest("a".repeat(MIN_REQUEST_LENGTH));
    expect(result.ok).toBe(true);
    expect(result.error).toBeNull();
  });

  it("accepts exactly the maximum length", () => {
    const result = validateRequest("a".repeat(MAX_REQUEST_LENGTH));
    expect(result.ok).toBe(true);
  });

  it("rejects one character above the maximum", () => {
    const result = validateRequest("a".repeat(MAX_REQUEST_LENGTH + 1));
    expect(result.ok).toBe(false);
    expect(result.error).toContain("4,000");
  });

  it("trims surrounding whitespace before returning the value", () => {
    const result = validateRequest("   Build a small portfolio site.   ");
    expect(result.ok).toBe(true);
    expect(result.value).toBe("Build a small portfolio site.");
  });
});
