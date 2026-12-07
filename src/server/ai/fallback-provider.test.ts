import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { ApiError } from "@/server/http/errors";
import { FallbackAIProvider } from "./fallback-provider";
import { GroqProvider } from "./groq-provider";
import type { AIProvider } from "./provider";

describe("FallbackAIProvider & Free-Tier Enforcement", () => {
  it("GroqProvider rejects non-free-tier models", () => {
    expect(() => new GroqProvider("gsk-test", "gpt-4-turbo")).toThrow(
      /free-tier models only/i,
    );
  });

  it("seamlessly switches to the next model/provider when the first hits a limit", async () => {
    const rateLimitedProvider: AIProvider = {
      name: "openrouter",
      analyseScope: vi.fn(async () => {
        throw new ApiError("RATE_LIMITED", 429, "Rate limit exceeded");
      }),
    };
    const backupProvider: AIProvider = {
      name: "groq",
      analyseScope: vi.fn(async () => ({
        payload: { projectTitle: "Recovered via Groq" },
        provider: "groq",
        model: "llama-3.3-70b-versatile",
        durationMs: 110,
        tokenUsage: null,
      })),
    };

    const chain = new FallbackAIProvider([
      { label: "openrouter:model-a:free", provider: rateLimitedProvider },
      { label: "groq:llama-3.3-70b-versatile", provider: backupProvider },
    ]);

    const res = await chain.analyseScope({
      request: "Build a website",
      systemPrompt: "sys",
      userPrompt: "user",
    });

    expect(res.provider).toBe("groq");
    expect(res.payload).toEqual({ projectTitle: "Recovered via Groq" });
  });

  it("throws honestly when all configured providers fail (never falls back to mock)", async () => {
    const failing: AIProvider = {
      name: "openrouter",
      analyseScope: vi.fn(async () => {
        throw new ApiError("AI_PROVIDER_ERROR", 502, "Provider down");
      }),
    };

    const chain = new FallbackAIProvider([
      { label: "openrouter:model-a:free", provider: failing },
    ]);

    await expect(
      chain.analyseScope({
        request: "Build a website",
        systemPrompt: "sys",
        userPrompt: "user",
      }),
    ).rejects.toThrow(/Provider down/);
  });
});
