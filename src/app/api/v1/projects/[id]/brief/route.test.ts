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

const TEST_PROJECT_ID = "11111111-1111-4111-8111-111111111111";

describe("/api/v1/projects/[id]/brief", () => {
  it("GET returns the project brief", async () => {
    const res = await GET(
      new Request(`http://localhost/api/v1/projects/${TEST_PROJECT_ID}/brief`),
      {
        params: Promise.resolve({ id: TEST_PROJECT_ID }),
      },
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.data.title).toBe("Coffee Shop");
  });

  it("PATCH updates brief fields and returns updated brief", async () => {
    const req = new Request(
      `http://localhost/api/v1/projects/${TEST_PROJECT_ID}/brief`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Updated Coffee Brief",
          fields: { overview: "Updated overview text." },
        }),
      },
    );

    const res = await PATCH(req, {
      params: Promise.resolve({ id: TEST_PROJECT_ID }),
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.data.title).toBe("Updated Coffee Brief");
    expect(body.data.fields[0].value).toBe("Updated overview text.");
  });

  it("returns 400 VALIDATION_ERROR for non-UUID project IDs", async () => {
    const res = await GET(
      new Request("http://localhost/api/v1/projects/not-a-uuid/brief"),
      { params: Promise.resolve({ id: "not-a-uuid" }) },
    );
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error.code).toBe("VALIDATION_ERROR");
  });
});
