import { describe, expect, it } from "vitest";
import { createCoffeeShopAnalysis } from "@/mocks/samples";
import {
  briefFieldValue,
  briefFieldsFor,
  briefTitleFor,
  checklistProgress,
  countsForAnalysis,
  findingsByStatus,
  statementFor,
} from "@/lib/selectors";
import type { SavedBrief } from "@/types/analysis";

const analysis = createCoffeeShopAnalysis();

describe("countsForAnalysis", () => {
  it("counts findings by status and questions", () => {
    expect(countsForAnalysis(analysis)).toEqual({
      confirmed: 5,
      unclear: 3,
      missing: 6,
      questions: 6,
    });
  });

  it("matches the number of findings in each group", () => {
    const counts = countsForAnalysis(analysis);
    expect(counts.confirmed).toBe(
      findingsByStatus(analysis.findings, "confirmed").length,
    );
    expect(counts.unclear).toBe(
      findingsByStatus(analysis.findings, "unclear").length,
    );
    expect(counts.missing).toBe(
      findingsByStatus(analysis.findings, "missing").length,
    );
  });
});

describe("checklistProgress", () => {
  it("defaults to the fixture's pre-checked deliverables", () => {
    const progress = checklistProgress(analysis, analysis.defaultChecked);
    expect(progress.total).toBe(8);
    expect(progress.checked).toBe(2);
    expect(progress.percent).toBe(25);
    expect(progress.confirmedCount).toBe(4);
    expect(progress.pendingCount).toBe(4);
  });

  it("ignores ids that are not real deliverables", () => {
    const progress = checklistProgress(analysis, [
      ...analysis.defaultChecked,
      "does-not-exist",
    ]);
    expect(progress.checked).toBe(2);
  });

  it("rounds the percentage", () => {
    const one = checklistProgress(analysis, ["d_responsive"]);
    expect(one.percent).toBe(13);
  });

  it("handles an empty checklist without dividing by zero", () => {
    const empty = { ...analysis, deliverables: [] };
    expect(checklistProgress(empty, []).percent).toBe(0);
  });
});

describe("brief selectors", () => {
  it("returns the default title when no saved draft exists", () => {
    expect(briefTitleFor(analysis, undefined)).toBe("Coffee Shop Website");
  });

  it("prefers a non-empty saved title", () => {
    const saved: SavedBrief = { title: "Coffee Shop Marketing Site", fields: {} };
    expect(briefTitleFor(analysis, saved)).toBe("Coffee Shop Marketing Site");
  });

  it("falls back to the default title for a blank saved title", () => {
    const saved: SavedBrief = { title: "   ", fields: {} };
    expect(briefTitleFor(analysis, saved)).toBe("Coffee Shop Website");
  });

  it("overlays only the saved field values", () => {
    const saved: SavedBrief = {
      fields: { overview: "Edited overview." },
    };
    const fields = briefFieldsFor(analysis, saved);
    expect(briefFieldValue(fields, "overview")).toBe("Edited overview.");
    expect(briefFieldValue(fields, "audience")).toBe(
      briefFieldValue(analysis.brief, "audience"),
    );
  });
});

describe("statementFor", () => {
  it("applies a finding edit when present", () => {
    const finding = analysis.findings[0]!;
    expect(statementFor(finding, { [finding.id]: "Updated" })).toBe("Updated");
  });

  it("falls back to the original statement", () => {
    const finding = analysis.findings[0]!;
    expect(statementFor(finding, undefined)).toBe(finding.statement);
    expect(statementFor(finding, {})).toBe(finding.statement);
  });
});
