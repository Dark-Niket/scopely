import type {
  AnalysisResult,
  BriefField,
  BriefFieldId,
  ChecklistProgress,
  Finding,
  FindingStatus,
  SavedBrief,
  AnalysisCounts,
} from "@/types/analysis";

export function countsForAnalysis(analysis: AnalysisResult): AnalysisCounts {
  return analysis.findings.reduce<AnalysisCounts>(
    (counts, finding) => {
      counts[finding.status] += 1;
      return counts;
    },
    {
      confirmed: 0,
      unclear: 0,
      missing: 0,
      questions: analysis.questions.length,
    },
  );
}

export function findingsByStatus(
  findings: Finding[],
  status: FindingStatus,
): Finding[] {
  return findings.filter((finding) => finding.status === status);
}

export function statementFor(
  finding: Finding,
  edits: Record<string, string> | undefined,
): string {
  return edits?.[finding.id] ?? finding.statement;
}

export function briefFieldsFor(
  analysis: AnalysisResult,
  saved: SavedBrief | undefined,
): BriefField[] {
  if (!saved) return analysis.brief;
  return analysis.brief.map((field) => {
    const override = saved.fields[field.id];
    return override === undefined ? field : { ...field, value: override };
  });
}

export function briefTitleFor(
  analysis: AnalysisResult,
  saved: SavedBrief | undefined,
): string {
  return saved?.title?.trim() ? saved.title : analysis.projectTitle;
}

export function checklistProgress(
  analysis: AnalysisResult,
  checked: string[],
): ChecklistProgress {
  const total = analysis.deliverables.length;
  const validChecked = checked.filter((id) =>
    analysis.deliverables.some((deliverable) => deliverable.id === id),
  );
  const checkedCount = validChecked.length;
  return {
    total,
    checked: checkedCount,
    percent: total === 0 ? 0 : Math.round((checkedCount / total) * 100),
    confirmedCount: analysis.deliverables.filter(
      (deliverable) => deliverable.group === "confirmed",
    ).length,
    pendingCount: analysis.deliverables.filter(
      (deliverable) => deliverable.group === "pending",
    ).length,
  };
}

export function briefFieldValue(
  fields: BriefField[],
  id: BriefFieldId,
): string {
  return fields.find((field) => field.id === id)?.value ?? "";
}

export function statusLabelForCount(count: number, singular: string): string {
  return `${count} ${singular}${count === 1 ? "" : "s"}`;
}
