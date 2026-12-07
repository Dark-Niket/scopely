import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { OpenRouterProvider } from "./openrouter-provider";
import { GroqProvider } from "./groq-provider";
import { GeminiProvider } from "./gemini-provider";

describe("AI Provider Adapters", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("OpenRouterProvider rejects non-free models when freeOnly is true", () => {
    expect(
      () => new OpenRouterProvider("sk-or-test", "openai/gpt-4o", true),
    ).toThrow(/free models only/i);
  });

  it("OpenRouterProvider parses tool_calls structured response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            model: "meta-llama/llama-3.3-70b-instruct:free",
            choices: [
              {
                message: {
                  tool_calls: [
                    {
                      function: {
                        name: "submit_scope_analysis",
                        arguments: JSON.stringify({ projectTitle: "Test" }),
                      },
                    },
                  ],
                },
              },
            ],
            usage: { prompt_tokens: 10, completion_tokens: 20, total_tokens: 30 },
          }),
          { status: 200 },
        ),
      ),
    );

    const provider = new OpenRouterProvider(
      "sk-or-test",
      "meta-llama/llama-3.3-70b-instruct:free",
      true,
    );
    const res = await provider.analyseScope({
      request: "Build a website",
      systemPrompt: "sys",
      userPrompt: "user",
    });

    expect(res.provider).toBe("openrouter");
    expect(res.payload).toEqual({ projectTitle: "Test" });
    expect(res.tokenUsage?.totalTokens).toBe(30);
  });

  it("GroqProvider parses structured response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            model: "llama-3.3-70b-versatile",
            choices: [
              {
                message: {
                  content: JSON.stringify({ projectTitle: "Groq Site" }),
                },
              },
            ],
          }),
          { status: 200 },
        ),
      ),
    );

    const provider = new GroqProvider("gsk-test", "llama-3.3-70b-versatile");
    const res = await provider.analyseScope({
      request: "Build a website",
      systemPrompt: "sys",
      userPrompt: "user",
    });

    expect(res.provider).toBe("groq");
    expect(res.payload).toEqual({ projectTitle: "Groq Site" });
  });

  it("GeminiProvider parses JSON response from Google AI Studio", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  parts: [{ text: JSON.stringify({ projectTitle: "Gemini Site" }) }],
                },
              },
            ],
            usageMetadata: {
              promptTokenCount: 12,
              candidatesTokenCount: 18,
              totalTokenCount: 30,
            },
          }),
          { status: 200 },
        ),
      ),
    );

    const provider = new GeminiProvider("gem-test", "gemini-2.0-flash");
    const res = await provider.analyseScope({
      request: "Build a website",
      systemPrompt: "sys",
      userPrompt: "user",
    });

    expect(res.provider).toBe("gemini");
    expect(res.payload).toEqual({ projectTitle: "Gemini Site" });
    expect(res.tokenUsage?.totalTokens).toBe(30);
  });
});
