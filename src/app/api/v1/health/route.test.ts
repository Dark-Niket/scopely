import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { GET } from "./route";

describe("GET /api/v1/health", () => {
  const origEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...origEnv };
  });

  it("reports degraded when DATABASE_URL is missing", async () => {
    delete process.env.DATABASE_URL;
    process.env.AI_PROVIDER = "mock";

    const res = await GET(new Request("http://localhost/api/v1/health"));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.data.status).toBe("degraded");
    expect(body.data.aiConfigured).toBe(true);
    expect(body.data.databaseConfigured).toBe(false);
  });

  it("reports ok when both AI and DATABASE_URL are configured", async () => {
    process.env.DATABASE_URL = "postgresql://localhost:5432/scopely";
    process.env.AI_PROVIDER = "mock";

    const res = await GET(new Request("http://localhost/api/v1/health"));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.data.status).toBe("ok");
    expect(body.data.aiConfigured).toBe(true);
    expect(body.data.databaseConfigured).toBe(true);
  });
});
