import { describe, expect, it } from "vitest";
import {
  MockAnalysisService,
  createGenericAnalysis,
  validateAnalysisResult,
  verifyAnalysis,
} from "@/services/analysis";
import { COFFEE_SAMPLE, SAMPLE_REQUESTS } from "@/mocks/samples";
import type { AnalysisResult, QuestionPriority } from "@/types/analysis";

const service = new MockAnalysisService();

const GENERIC_REQUEST =
  "We need a website for our bakery with a budget of $5,000 and we want it live in six weeks. Please include a menu page and a contact form.";

async function analyseCoffee(): Promise<AnalysisResult> {
  return service.analyse(COFFEE_SAMPLE.request);
}

function priorities(result: AnalysisResult): Record<QuestionPriority, number> {
  return result.questions.reduce<Record<QuestionPriority, number>>(
    (counts, question) => {
      counts[question.priority] += 1;
      return counts;
    },
    { high: 0, medium: 0, low: 0 },
  );
}

describe("MockAnalysisService — coffee sample", () => {
  it("returns the canonical 5 confirmed / 3 unclear / 6 missing split", async () => {
    const result = await analyseCoffee();
    expect(result.projectTitle).toBe("Coffee Shop Website");
    const counts = result.findings.reduce<Record<string, number>>(
      (acc, finding) => {
        acc[finding.status] = (acc[finding.status] ?? 0) + 1;
        return acc;
      },
      {},
    );
    expect(counts).toEqual({ confirmed: 5, unclear: 3, missing: 6 });
  });

  it("returns 6 questions with a 2 / 3 / 1 priority split", async () => {
    const result = await analyseCoffee();
    expect(result.questions).toHaveLength(6);
    expect(priorities(result)).toEqual({ high: 2, medium: 3, low: 1 });
  });

  it("returns 8 deliverables, 4 confirmed / 4 pending and 2 default checks", async () => {
    const result = await analyseCoffee();
    expect(result.deliverables).toHaveLength(8);
    expect(
      result.deliverables.filter((item) => item.group === "confirmed"),
    ).toHaveLength(4);
    expect(
      result.deliverables.filter((item) => item.group === "pending"),
    ).toHaveLength(4);
    expect(result.defaultChecked).toHaveLength(2);
  });

  it("includes the expected confirmed statements", async () => {
    const result = await analyseCoffee();
    const statements = result.findings.map((finding) => finding.statement);
    expect(statements).toContain("Website requested");
    expect(statements).toContain("Menu should be displayed");
  });

  it("passes the quote invariant with no violations", async () => {
    const result = await analyseCoffee();
    const report = verifyAnalysis(result);
    expect(report.violations).toEqual([]);
    expect(report.checked).toBe(result.findings.length);
  });

  it("never attaches a quote to a missing finding", async () => {
    const result = await analyseCoffee();
    const missing = result.findings.filter(
      (finding) => finding.status === "missing",
    );
    expect(missing).not.toHaveLength(0);
    for (const finding of missing) expect(finding.quote).toBeNull();
  });

  it("gives every sample a unique id for each analysis", async () => {
    const first = await analyseCoffee();
    await new Promise((resolve) => setTimeout(resolve, 5));
    const second = await analyseCoffee();
    expect(first.id).not.toBe(second.id);
  });
});

describe("quote verifier", () => {
  it("rejects a tampered quote that is not in the request", async () => {
    const result = await analyseCoffee();
    const tampered: AnalysisResult = {
      ...result,
      findings: result.findings.map((finding, index) =>
        index === 0 ? { ...finding, quote: "This text never appeared" } : finding,
      ),
    };
    const problems = validateAnalysisResult(tampered);
    expect(problems.some((problem) => problem.includes("not a verbatim"))).toBe(
      true,
    );
  });

  it("rejects a confirmed finding with a null quote", async () => {
    const result = await analyseCoffee();
    const tampered: AnalysisResult = {
      ...result,
      findings: result.findings.map((finding, index) =>
        index === 0 ? { ...finding, quote: null } : finding,
      ),
    };
    const problems = validateAnalysisResult(tampered);
    expect(problems.some((problem) => problem.includes("require a quote"))).toBe(
      true,
    );
  });

  it("rejects a missing finding that carries a quote", async () => {
    const result = await analyseCoffee();
    const missingIndex = result.findings.findIndex(
      (finding) => finding.status === "missing",
    );
    const tampered: AnalysisResult = {
      ...result,
      findings: result.findings.map((finding, index) =>
        index === missingIndex
          ? { ...finding, quote: "my coffee shop" }
          : finding,
      ),
    };
    const problems = validateAnalysisResult(tampered);
    expect(
      problems.some((problem) => problem.includes("must not carry a quote")),
    ).toBe(true);
  });
});

describe("generic analyser", () => {
  it("is deterministic for identical input", () => {
    const first = createGenericAnalysis(GENERIC_REQUEST, "2026-01-01T00:00:00.000Z");
    const second = createGenericAnalysis(
      GENERIC_REQUEST,
      "2026-01-01T00:00:00.000Z",
    );
    expect(second).toEqual(first);
  });

  it("does not mark budget as missing when a figure is stated", () => {
    const result = createGenericAnalysis(GENERIC_REQUEST);
    const missingBudget = result.findings.find(
      (finding) =>
        finding.status === "missing" && /budget/i.test(finding.statement),
    );
    expect(missingBudget).toBeUndefined();
    expect(
      result.findings.some(
        (finding) => finding.status === "confirmed" && /budget/i.test(finding.statement),
      ),
    ).toBe(true);
  });

  it("recognises a concrete timeline as confirmed", () => {
    const result = createGenericAnalysis(GENERIC_REQUEST);
    expect(
      result.findings.some(
        (finding) =>
          finding.status === "confirmed" && /timeline/i.test(finding.statement),
      ),
    ).toBe(true);
  });

  it("treats Shopify input as e-commerce flavoured", () => {
    const result = createGenericAnalysis(
      "We sell handmade candles and want a Shopify store with product pages, a cart and checkout. Our budget is £8,000 and we need it within eight weeks.",
    );
    expect(result.projectTitle.toLowerCase()).toContain("store");
    expect(
      result.findings.some((finding) => /shopify|e-?commerce|store/i.test(finding.statement)),
    ).toBe(true);
    expect(result.deliverables.length).toBeGreaterThan(0);
  });

  it("keeps the same result for a sample as the dedicated fixture", async () => {
    const result = await service.analyse(SAMPLE_REQUESTS[1]!.request);
    expect(result.projectTitle).toBe("Fitness Studio Mobile App");
  });
});
