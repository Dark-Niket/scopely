import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/server/security/session", () => ({
  getOrCreateSession: vi.fn(async () => ({
    sessionId: "sess_test_1",
    isNew: true,
  })),
  attachSessionCookie: vi.fn(),
}));
vi.mock("@/server/services/analysis-orchestrator", () => ({
  orchestrateAnalysis: vi.fn(async ({ rawRequest }) => ({
    cached: false,
    persisted: false,
    rejectedFindingCount: 0,
    analysis: {
      id: "an_test_1",
      projectTitle: "Test Project",
      request: rawRequest,
      createdAt: "2026-12-07T00:00:00.000Z",
      engine: "ai",
      source: "ai",
      findings: [],
      questions: [],
      brief: [],
      deliverables: [],
      defaultChecked: [],
    },
  })),
}));

import { resetRateLimits } from "@/server/security/rate-limit";
import { POST } from "./route";

describe("POST /api/v1/analyses", () => {
  beforeEach(() => {
    resetRateLimits();
  });

  it("returns 400 VALIDATION_ERROR for short requests", async () => {
    const req = new Request("http://localhost/api/v1/analyses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ request: "too short" }),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error.code).toBe("VALIDATION_ERROR");
  });

  it("returns 201 with validated AnalysisResult for valid input", async () => {
    const req = new Request("http://localhost/api/v1/analyses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        request:
          "Build a modern website for my coffee shop with menu display and contact form.",
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.data.id).toBe("an_test_1");
    expect(body.data.engine).toBe("ai");
  });
});
