"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type {
  AnalysisResult,
  QuestionReviewStatus,
  SavedBrief,
} from "@/types/analysis";

export const WORKSPACE_STORAGE_KEY = "scopely-workspace-v1";
export const MAX_HISTORY = 8;

interface WorkspaceState {
  analyses: AnalysisResult[];
  currentId: string | null;
  pendingRequest: string;
  findingEdits: Record<string, Record<string, string>>;
  briefEdits: Record<string, SavedBrief>;
  checked: Record<string, string[]>;
  questionReviews: Record<string, Record<string, QuestionReviewStatus>>;
  hydrated: boolean;

  addAnalysis: (result: AnalysisResult) => void;
  startAnalysis: (request: string) => void;
  loadAnalysis: (id: string) => void;
  updateFinding: (analysisId: string, findingId: string, statement: string) => void;
  resetFinding: (analysisId: string, findingId: string) => void;
  saveBrief: (analysisId: string, saved: SavedBrief) => void;
  toggleDeliverable: (analysisId: string, deliverableId: string) => void;
  updateQuestionReview: (
    analysisId: string,
    questionId: string,
    reviewStatus: QuestionReviewStatus,
  ) => void;
  clearWorkspace: () => void;
  setHydrated: () => void;
}

const initialData = {
  analyses: [] as AnalysisResult[],
  currentId: null as string | null,
  pendingRequest: "",
  findingEdits: {} as Record<string, Record<string, string>>,
  briefEdits: {} as Record<string, SavedBrief>,
  checked: {} as Record<string, string[]>,
  questionReviews: {} as Record<string, Record<string, QuestionReviewStatus>>,
};

export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    (set) => ({
      ...initialData,
      hydrated: false,

      addAnalysis: (result) =>
        set((state) => {
          const withoutDuplicate = state.analyses.filter(
            (item) => item.id !== result.id,
          );
          const analyses = [result, ...withoutDuplicate].slice(0, MAX_HISTORY);
          return {
            analyses,
            currentId: result.id,
            pendingRequest: "",
            checked: {
              ...state.checked,
              [result.id]:
                state.checked[result.id] ?? result.defaultChecked,
            },
            findingEdits: {
              ...state.findingEdits,
              [result.id]: state.findingEdits?.[result.id] ?? {},
            },
            questionReviews: {
              ...state.questionReviews,
              [result.id]: state.questionReviews?.[result.id] ?? {},
            },
          };
        }),

      startAnalysis: (request) => set({ pendingRequest: request }),

      loadAnalysis: (id) =>
        set((state) =>
          state.analyses.some((item) => item.id === id)
            ? { currentId: id }
            : state,
        ),

      updateFinding: (analysisId, findingId, statement) =>
        set((state) => ({
          findingEdits: {
            ...state.findingEdits,
            [analysisId]: {
              ...state.findingEdits[analysisId],
              [findingId]: statement,
            },
          },
        })),

      resetFinding: (analysisId, findingId) =>
        set((state) => {
          const existing = state.findingEdits[analysisId];
          if (!existing) return state;
          const next = { ...existing };
          delete next[findingId];
          return {
            findingEdits: {
              ...state.findingEdits,
              [analysisId]: next,
            },
          };
        }),

      saveBrief: (analysisId, saved) =>
        set((state) => ({
          briefEdits: { ...state.briefEdits, [analysisId]: saved },
        })),

      toggleDeliverable: (analysisId, deliverableId) =>
        set((state) => {
          const current = state.checked[analysisId] ?? [];
          const next = current.includes(deliverableId)
            ? current.filter((id) => id !== deliverableId)
            : [...current, deliverableId];
          return {
            checked: { ...state.checked, [analysisId]: next },
          };
        }),

      updateQuestionReview: (analysisId, questionId, reviewStatus) =>
        set((state) => ({
          questionReviews: {
            ...state.questionReviews,
            [analysisId]: {
              ...state.questionReviews[analysisId],
              [questionId]: reviewStatus,
            },
          },
        })),

      clearWorkspace: () =>
        set({
          ...initialData,
          hydrated: true,
        }),

      setHydrated: () => set({ hydrated: true }),
    }),
    {
      name: WORKSPACE_STORAGE_KEY,
      version: 1,
      skipHydration: true,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        analyses: state.analyses,
        currentId: state.currentId,
        pendingRequest: state.pendingRequest,
        findingEdits: state.findingEdits,
        briefEdits: state.briefEdits,
        checked: state.checked,
        questionReviews: state.questionReviews,
      }),
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          // Corrupt or unavailable storage must never crash the app.
          state?.clearWorkspace();
        }
        state?.setHydrated();
      },
    },
  ),
);
