import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { validateAndBuildAnalysisResult } from "./output-validator";

const SAMPLE_REQUEST =
  "Build a modern website for my coffee shop. It should work on mobile and show our menu.";

const BASE_METADATA = {
  provider: "anthropic",
  model: "claude-3-5-haiku-latest",
  promptVersion: "scope-analysis-v1",
  durationMs: 420,
  tokenUsage: { inputTokens: 100, outputTokens: 200, totalTokens: 300 },
  cached: false,
};

function makePayload(overrides: Record<string, unknown> = {}) {
  return {
    projectTitle: "Coffee Shop Website",
    findings: [
      {
        id: "f_web",
        status: "confirmed",
        statement: "Website for coffee shop",
        detail: "",
        quote: "website for my coffee shop",
        category: "deliverable",
      },
      {
        id: "f_modern",
        status: "unclear",
        statement: "\"Modern\" visual direction",
        detail: "Style preferences are undefined.",
        quote: "modern website",
        category: "constraint",
      },
      {
        id: "f_budget",
        status: "missing",
        statement: "Budget range",
        detail: "Not mentioned.",
        quote: null,
        category: "constraint",
      },
    ],
    questions: [
      {
        id: "q_budget",
        priority: "high",
        question: "What is your target budget range?",
        reason: "Determines scope.",
        relatedFindingId: "f_budget",
        label: "Missing: Budget range",
      },
    ],
    brief: [
      {
        id: "overview",
        label: "Project Overview",
        value: "Coffee shop website.",
        status: "confirmed",
        statusLabel: "Confirmed",
      },
    ],
    deliverables: [
      {
        id: "d_site",
        title: "Coffee shop website",
        description: "Responsive website",
        group: "confirmed",
        pendingLabel: "Confirmed",
      },
    ],
    defaultChecked: ["d_site"],
    ...overrides,
  };
}

describe("validateAndBuildAnalysisResult", () => {
  it("accepts valid structured output and fills missing brief fields", () => {
    const { result, rejectedFindingCount } = validateAndBuildAnalysisResult({
      id: "an_1",
      request: SAMPLE_REQUEST,
      createdAt: "2026-12-07T00:00:00.000Z",
      rawPayload: makePayload(),
      metadata: BASE_METADATA,
    });

    expect(rejectedFindingCount).toBe(0);
    expect(result.engine).toBe("ai");
    expect(result.findings).toHaveLength(3);
    expect(result.findings[0]?.evidence).toEqual({
      quote: "website for my coffee shop",
      verified: true,
    });
    expect(result.findings[2]?.quote).toBeNull();
    expect(result.brief).toHaveLength(10);
    expect(result.brief.find((f) => f.id === "timeline")?.status).toBe("missing");
  });

  it("rejects confirmed findings with fabricated quotes not in request", () => {
    const payload = makePayload({
      findings: [
        {
          id: "f_fake",
          status: "confirmed",
          statement: "Budget is $50,000",
          detail: "",
          quote: "Budget is $50,000",
          category: "constraint",
        },
        {
          id: "f_real",
          status: "confirmed",
          statement: "Mobile support",
          detail: "",
          quote: "work on mobile",
          category: "feature",
        },
      ],
      questions: [
        {
          id: "q_orphan",
          priority: "high",
          question: "Confirm budget?",
          reason: "Clarify.",
          relatedFindingId: "f_fake",
          label: "Budget",
        },
      ],
    });

    const { result, rejectedFindingCount } = validateAndBuildAnalysisResult({
      id: "an_2",
      request: SAMPLE_REQUEST,
      createdAt: "2026-12-07T00:00:00.000Z",
      rawPayload: payload,
      metadata: BASE_METADATA,
    });

    expect(rejectedFindingCount).toBe(1);
    expect(result.findings.map((f) => f.id)).toEqual(["f_real"]);
    expect(result.questions[0]?.relatedFindingId).toBeNull();
  });

  it("forces missing findings to have null quote even if model included one", () => {
    const payload = makePayload({
      findings: [
        {
          id: "f_budget",
          status: "missing",
          statement: "Budget range",
          detail: "Not stated",
          quote: "coffee shop",
          category: "constraint",
        },
      ],
    });

    const { result } = validateAndBuildAnalysisResult({
      id: "an_3",
      request: SAMPLE_REQUEST,
      createdAt: "2026-12-07T00:00:00.000Z",
      rawPayload: payload,
      metadata: BASE_METADATA,
    });

    expect(result.findings[0]?.quote).toBeNull();
  });

  it("throws AI_PROVIDER_ERROR when raw payload fails schema", () => {
    expect(() =>
      validateAndBuildAnalysisResult({
        id: "an_4",
        request: SAMPLE_REQUEST,
        createdAt: "2026-12-07T00:00:00.000Z",
        rawPayload: { invalid: true },
        metadata: BASE_METADATA,
      }),
    ).toThrow(/structured schema/i);
  });

  it("rejects single-character quotes and throws if all non-missing findings fail quote verification", () => {
    const payload = makePayload({
      findings: [
        {
          id: "f_bad",
          status: "confirmed",
          statement: "Bad 1-char quote",
          detail: "",
          quote: ".",
          category: "feature",
        },
        {
          id: "f_budget",
          status: "missing",
          statement: "Budget",
          detail: "Not mentioned.",
          quote: null,
          category: "constraint",
        },
      ],
    });

    expect(() =>
      validateAndBuildAnalysisResult({
        id: "an_5",
        request: SAMPLE_REQUEST,
        createdAt: "2026-12-07T00:00:00.000Z",
        rawPayload: payload,
        metadata: BASE_METADATA,
      }),
    ).toThrow(/quotation verification/i);
  });
});
