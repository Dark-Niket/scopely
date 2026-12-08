import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { OpenRouterProvider } from "./openrouter-provider";
import { GroqProvider } from "./groq-provider";
import { GeminiProvider } from "./gemini-provider";

function validPayload(title: string) {
  return {
    projectTitle: title,
    findings: [
      {
        id: "f1",
        status: "confirmed",
        statement: "Website requested",
        detail: "",
        quote: "Build a website",
        category: "deliverable",
      },
    ],
    questions: [],
    brief: [
      {
        id: "overview",
        label: "Project Overview",
        value: "Website project",
        status: "confirmed",
        statusLabel: "Confirmed",
      },
    ],
    deliverables: [],
    defaultChecked: [],
  };
}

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
    const expected = validPayload("Test");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            model: "openrouter/free",
            choices: [
              {
                message: {
                  tool_calls: [
                    {
                      function: {
                        name: "submit_scope_analysis",
                        arguments: JSON.stringify(expected),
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
      "openrouter/free",
      true,
    );
    const res = await provider.analyseScope({
      request: "Build a website",
      systemPrompt: "sys",
      userPrompt: "user",
    });

    expect(res.provider).toBe("openrouter");
    expect(res.payload).toEqual(expected);
    expect(res.tokenUsage?.totalTokens).toBe(30);
  });

  it("GroqProvider sends response_format json_object and strips markdown fences", async () => {
    const expected = validPayload("Groq Fenced");
    const fetchMock = vi.fn(async () =>
      new Response(
        JSON.stringify({
          model: "openai/gpt-oss-120b",
          choices: [
            {
              message: {
                content: `\`\`\`json\n${JSON.stringify(expected)}\n\`\`\``,
              },
            },
          ],
          usage: { prompt_tokens: 12, completion_tokens: 18, total_tokens: 30 },
        }),
        { status: 200 },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    const provider = new GroqProvider("gsk-test", "openai/gpt-oss-120b");
    const res = await provider.analyseScope({
      request: "Build a website",
      systemPrompt: "sys",
      userPrompt: "user",
    });

    expect(res.provider).toBe("groq");
    expect(res.payload).toEqual(expected);
    const [, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      { body: string },
    ];
    const sent = JSON.parse(init.body) as {
      response_format?: { type: string };
      messages: Array<{ role: string; content: string }>;
    };
    expect(sent.response_format).toEqual({ type: "json_object" });
    expect(sent.messages[0]?.content).toContain("aiRawAnalysisSchema".replace("aiRawAnalysisSchema", "projectTitle"));
  });

  it("GroqProvider parses structured response", async () => {
    const expected = validPayload("Groq Site");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            model: "openai/gpt-oss-120b",
            choices: [
              {
                message: {
                  content: JSON.stringify(expected),
                },
              },
            ],
          }),
          { status: 200 },
        ),
      ),
    );

    const provider = new GroqProvider("gsk-test", "openai/gpt-oss-120b");
    const res = await provider.analyseScope({
      request: "Build a website",
      systemPrompt: "sys",
      userPrompt: "user",
    });

    expect(res.provider).toBe("groq");
    expect(res.payload).toEqual(expected);
  });

  it("GeminiProvider parses JSON response from Google AI Studio", async () => {
    const expected = validPayload("Gemini Site");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  parts: [{ text: JSON.stringify(expected) }],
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

    const provider = new GeminiProvider("gem-test", "gemini-2.5-flash");
    const res = await provider.analyseScope({
      request: "Build a website",
      systemPrompt: "sys",
      userPrompt: "user",
    });

    expect(res.provider).toBe("gemini");
    expect(res.payload).toEqual(expected);
    expect(res.tokenUsage?.totalTokens).toBe(30);
  });
});
