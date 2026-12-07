import { describe, expect, it } from "vitest";
import { ApiError, jsonError, requireUuid, toErrorResponse } from "./errors";

describe("HTTP error helpers", () => {
  it("formats jsonError with code, message, and status", async () => {
    const res = jsonError("VALIDATION_ERROR", 400, "Invalid request");
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body).toEqual({
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid request",
      },
    });
  });

  it("converts ApiError instances in toErrorResponse", async () => {
    const res = toErrorResponse(
      new ApiError("AI_TIMEOUT", 504, "Analysis timed out"),
    );
    expect(res.status).toBe(504);
    const body = await res.json();
    expect(body.error.code).toBe("AI_TIMEOUT");
  });

  it("masks unexpected errors as INTERNAL_ERROR", async () => {
    const res = toErrorResponse(new Error("secret db password leaked"));
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body.error.code).toBe("INTERNAL_ERROR");
    expect(body.error.message).not.toContain("secret");
  });

  it("validates UUID path parameters via requireUuid", () => {
    const valid = "11111111-1111-4111-8111-111111111111";
    expect(requireUuid(valid, "project ID")).toBe(valid);
    expect(() => requireUuid("not-a-uuid", "project ID")).toThrow(ApiError);
  });
});
