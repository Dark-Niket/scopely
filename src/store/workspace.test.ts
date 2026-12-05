import { beforeEach, describe, expect, it } from "vitest";
import { createCoffeeShopAnalysis } from "@/mocks/samples";
import { MAX_HISTORY, useWorkspaceStore } from "@/store/workspace";
import type { AnalysisResult } from "@/types/analysis";

function analysisWithId(id: string): AnalysisResult {
  return { ...createCoffeeShopAnalysis(), id };
}

beforeEach(() => {
  useWorkspaceStore.getState().clearWorkspace();
  window.localStorage.clear();
});

describe("workspace store", () => {
  it("addAnalysis makes the result current and clears the pending request", () => {
    const store = useWorkspaceStore.getState();
    store.startAnalysis("Draft request");
    store.addAnalysis(analysisWithId("a1"));

    const state = useWorkspaceStore.getState();
    expect(state.currentId).toBe("a1");
    expect(state.analyses[0]?.id).toBe("a1");
    expect(state.pendingRequest).toBe("");
  });

  it("prepends new analyses and caps history", () => {
    const store = useWorkspaceStore.getState();
    for (let index = 0; index < MAX_HISTORY + 2; index += 1) {
      useWorkspaceStore.getState().addAnalysis(analysisWithId(`a${index}`));
    }
    const state = useWorkspaceStore.getState();
    expect(state.analyses).toHaveLength(MAX_HISTORY);
    expect(state.analyses[0]?.id).toBe(`a${MAX_HISTORY + 1}`);
    expect(store).toBeDefined();
  });

  it("seeds checked deliverables from the analysis default", () => {
    const analysis = analysisWithId("a1");
    useWorkspaceStore.getState().addAnalysis(analysis);
    expect(useWorkspaceStore.getState().checked.a1).toEqual(
      analysis.defaultChecked,
    );
  });

  it("updateFinding stores an edit keyed by analysis and finding", () => {
    useWorkspaceStore.getState().addAnalysis(analysisWithId("a1"));
    useWorkspaceStore
      .getState()
      .updateFinding("a1", "f_menu", "Menu page with prices");
    expect(
      useWorkspaceStore.getState().findingEdits.a1?.f_menu,
    ).toBe("Menu page with prices");
  });

  it("resetFinding removes a single edit and leaves others", () => {
    useWorkspaceStore.getState().addAnalysis(analysisWithId("a1"));
    const store = useWorkspaceStore.getState();
    store.updateFinding("a1", "f_menu", "Edited menu");
    store.updateFinding("a1", "f_contact", "Edited contact");
    store.resetFinding("a1", "f_menu");

    expect(useWorkspaceStore.getState().findingEdits.a1).toEqual({
      f_contact: "Edited contact",
    });
  });

  it("saveBrief stores overrides for the analysis", () => {
    useWorkspaceStore.getState().addAnalysis(analysisWithId("a1"));
    useWorkspaceStore.getState().saveBrief("a1", {
      title: "New title",
      fields: { overview: "New overview" },
    });
    expect(useWorkspaceStore.getState().briefEdits.a1).toEqual({
      title: "New title",
      fields: { overview: "New overview" },
    });
  });

  it("toggleDeliverable adds then removes an id", () => {
    useWorkspaceStore.getState().addAnalysis(analysisWithId("a1"));
    useWorkspaceStore.getState().toggleDeliverable("a1", "d_menu");

    expect(useWorkspaceStore.getState().checked.a1).toContain("d_menu");
    useWorkspaceStore.getState().toggleDeliverable("a1", "d_menu");
    expect(useWorkspaceStore.getState().checked.a1).not.toContain("d_menu");
  });

  it("loadAnalysis switches the current analysis without dropping history", () => {
    useWorkspaceStore.getState().addAnalysis(analysisWithId("a1"));
    useWorkspaceStore.getState().addAnalysis(analysisWithId("a2"));
    useWorkspaceStore.getState().loadAnalysis("a1");

    const state = useWorkspaceStore.getState();
    expect(state.currentId).toBe("a1");
    expect(state.analyses.map((analysis) => analysis.id)).toEqual([
      "a2",
      "a1",
    ]);
  });

  it("ignores loadAnalysis for an unknown id", () => {
    useWorkspaceStore.getState().addAnalysis(analysisWithId("a1"));
    useWorkspaceStore.getState().loadAnalysis("missing");
    expect(useWorkspaceStore.getState().currentId).toBe("a1");
  });

  it("clearWorkspace empties every persisted collection", () => {
    useWorkspaceStore.getState().addAnalysis(analysisWithId("a1"));
    useWorkspaceStore.getState().clearWorkspace();

    const state = useWorkspaceStore.getState();
    expect(state.analyses).toEqual([]);
    expect(state.currentId).toBeNull();
    expect(state.findingEdits).toEqual({});
    expect(state.briefEdits).toEqual({});
    expect(state.checked).toEqual({});
  });
});
