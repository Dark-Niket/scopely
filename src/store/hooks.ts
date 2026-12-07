"use client";

import { useEffect, useMemo } from "react";
import { useWorkspaceStore } from "./workspace";
import {
  briefTitleFor,
  checklistProgress,
  countsForAnalysis,
  briefFieldsFor,
  statementFor,
} from "@/lib/selectors";
import type {
  AnalysisResult,
  BriefField,
  ChecklistProgress,
  Finding,
  QuestionReviewStatus,
  SavedBrief,
  AnalysisCounts,
} from "@/types/analysis";

/** Rehydrate the persisted store once on the client. */
export function StoreHydrator() {
  useEffect(() => {
    void useWorkspaceStore.persist.rehydrate();
  }, []);
  return null;
}

export function useHydrated(): boolean {
  return useWorkspaceStore((state) => state.hydrated);
}

export function useAnalyses(): AnalysisResult[] {
  return useWorkspaceStore((state) => state.analyses);
}

export function useCurrentAnalysis(): AnalysisResult | null {
  return useWorkspaceStore((state) => {
    if (!state.currentId) return null;
    return state.analyses.find((item) => item.id === state.currentId) ?? null;
  });
}

export function useCurrentAnalysisId(): string | null {
  return useWorkspaceStore((state) => state.currentId);
}

export function usePendingRequest(): string {
  return useWorkspaceStore((state) => state.pendingRequest);
}

const EMPTY_FINDING_EDITS: Record<string, string> = {};
const EMPTY_CHECKED: string[] = [];
const EMPTY_QUESTION_REVIEWS: Record<string, QuestionReviewStatus> = {};
const EMPTY_QUESTION_ANSWERS: Record<string, string> = {};

export function useFindingEdits(analysisId: string | null): Record<string, string> {
  return useWorkspaceStore((state) =>
    analysisId
      ? (state.findingEdits?.[analysisId] ?? EMPTY_FINDING_EDITS)
      : EMPTY_FINDING_EDITS,
  );
}

export function useBriefEdits(analysisId: string | null): SavedBrief | undefined {
  return useWorkspaceStore((state) =>
    analysisId ? state.briefEdits?.[analysisId] : undefined,
  );
}

export function useCheckedDeliverables(analysisId: string | null): string[] {
  return useWorkspaceStore((state) =>
    analysisId ? (state.checked?.[analysisId] ?? EMPTY_CHECKED) : EMPTY_CHECKED,
  );
}

export function useQuestionReviews(
  analysisId: string | null,
): Record<string, QuestionReviewStatus> {
  return useWorkspaceStore((state) =>
    analysisId
      ? (state.questionReviews?.[analysisId] ?? EMPTY_QUESTION_REVIEWS)
      : EMPTY_QUESTION_REVIEWS,
  );
}

export function useQuestionAnswers(
  analysisId: string | null,
): Record<string, string> {
  return useWorkspaceStore((state) =>
    analysisId
      ? (state.questionAnswers?.[analysisId] ?? EMPTY_QUESTION_ANSWERS)
      : EMPTY_QUESTION_ANSWERS,
  );
}

export interface CurrentAnalysisView {
  analysis: AnalysisResult;
  findings: Finding[];
  counts: AnalysisCounts;
  briefFields: BriefField[];
  briefTitle: string;
  progress: ChecklistProgress;
}

/** Everything a workspace screen needs, derived in one place. */
export function useCurrentAnalysisView(): CurrentAnalysisView | null {
  const analysis = useCurrentAnalysis();
  const edits = useFindingEdits(analysis?.id ?? null);
  const savedBrief = useBriefEdits(analysis?.id ?? null);
  const checked = useCheckedDeliverables(analysis?.id ?? null);

  return useMemo(() => {
    if (!analysis) return null;
    return {
      analysis,
      findings: analysis.findings.map((finding) => ({
        ...finding,
        statement: statementFor(finding, edits),
      })),
      counts: countsForAnalysis(analysis),
      briefFields: briefFieldsFor(analysis, savedBrief),
      briefTitle: briefTitleFor(analysis, savedBrief),
      progress: checklistProgress(analysis, checked),
    };
  }, [analysis, edits, savedBrief, checked]);
}
