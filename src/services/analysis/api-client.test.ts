import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ApiAnalysisService,
  ApiClientError,
  syncBriefEdit,
  syncDeliverableStatus,
} from "./api-client";

describe("ApiAnalysisService", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("posts to /api/v1/analyses and returns the AnalysisResult", async () => {
    const mockResult = {
      id: "an_1",
      projectTitle: "Coffee Site",
      request: "Build a coffee website.",
      createdAt: "2026-12-07T00:00:00.000Z",
      engine: "ai",
      findings: [],
      questions: [],
      brief: [],
      deliverables: [],
      defaultChecked: [],
    };

    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ data: mockResult }), { status: 201 }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const service = new ApiAnalysisService();
    const res = await service.analyse("Build a coffee website.");

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/v1/analyses",
      expect.objectContaining({ method: "POST" }),
    );
    expect(res.id).toBe("an_1");
    expect(res.engine).toBe("ai");
  });

  it("throws ApiClientError on failure without falling back to mock", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            error: {
              code: "AI_PROVIDER_ERROR",
              message: "Upstream AI failed.",
            },
          }),
          { status: 502 },
        ),
      ),
    );

    const service = new ApiAnalysisService();
    await expect(service.analyse("Build a website.")).rejects.toThrow(
      ApiClientError,
    );
  });

  it("syncs brief edits and deliverable toggles to project endpoints", async () => {
    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ data: { updated: true, title: "T" } }), {
        status: 200,
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await syncBriefEdit("p1", { title: "T", fields: { overview: "Updated" } });
    await syncDeliverableStatus("p1", "d1", true);

    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      "/api/v1/projects/p1/brief",
      expect.objectContaining({ method: "PATCH" }),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      "/api/v1/projects/p1/deliverables/d1",
      expect.objectContaining({ method: "PATCH" }),
    );
  });
});
