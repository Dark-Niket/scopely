import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/server/security/session", () => ({
  getOrCreateSession: vi.fn(async () => ({
    sessionId: "sess_test_1",
    isNew: false,
  })),
  attachSessionCookie: vi.fn(),
}));
vi.mock("@/server/db", () => ({
  isDatabaseConfigured: vi.fn(() => true),
}));
vi.mock("@/server/db/repositories/project-repo", () => ({
  getProjectWithLatestAnalysis: vi.fn(async () => ({
    project: { id: "p1", title: "Coffee Shop" },
    analysis: {
      id: "an_1",
      projectTitle: "Coffee Shop",
      brief: [
        {
          id: "overview",
          label: "Project Overview",
          value: "Coffee website",
          status: "confirmed",
          statusLabel: "Confirmed",
        },
      ],
    },
  })),
  updateProjectBrief: vi.fn(async ({ title, fields }) => ({
    title: title ?? "Coffee Shop",
    fields: [
      {
        id: "overview",
        label: "Project Overview",
        value: fields?.overview ?? "Coffee website",
        status: "confirmed",
        statusLabel: "Confirmed",
      },
    ],
  })),
}));

import { GET, PATCH } from "./route";

describe("/api/v1/projects/[id]/brief", () => {
  it("GET returns the project brief", async () => {
    const res = await GET(new Request("http://localhost/api/v1/projects/p1/brief"), {
      params: Promise.resolve({ id: "p1" }),
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.data.title).toBe("Coffee Shop");
  });

  it("PATCH updates brief fields and returns updated brief", async () => {
    const req = new Request("http://localhost/api/v1/projects/p1/brief", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Updated Coffee Brief",
        fields: { overview: "Updated overview text." },
      }),
    });

    const res = await PATCH(req, { params: Promise.resolve({ id: "p1" }) });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.data.title).toBe("Updated Coffee Brief");
    expect(body.data.fields[0].value).toBe("Updated overview text.");
  });
});
