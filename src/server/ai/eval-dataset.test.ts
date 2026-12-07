import { describe, expect, it, vi } from "vitest";
import dataset from "../../../tests/eval/dataset.json";

vi.mock("server-only", () => ({}));

import { runScopeAnalysisPipeline } from "./pipeline";
import { verifyAnalysis } from "@/services/analysis/verify";

describe("AI Evaluation Dataset (structural & invariant checks)", () => {
  it("contains all 12 canonical evaluation scenarios", () => {
    expect(dataset).toHaveLength(12);
  });

  it.each(dataset)(
    "enforces quote and classification invariants on $id ($category)",
    async (item) => {
      const { analysis } = await runScopeAnalysisPipeline({
        rawRequest: item.request,
        provider: null,
      });

      const report = verifyAnalysis(analysis);
      expect(report.violations).toEqual([]);
      expect(analysis.brief).toHaveLength(10);
      expect(analysis.findings.length).toBeGreaterThan(0);

      for (const finding of analysis.findings) {
        if (finding.status === "missing") {
          expect(finding.quote).toBeNull();
        } else {
          expect(finding.quote).toBeTruthy();
          expect(analysis.request).toContain(finding.quote);
        }
      }
    },
  );
});
