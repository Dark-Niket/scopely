import "server-only";

import { getServerEnv } from "@/server/config/env";
import { ApiError } from "@/server/http/errors";
import { aiRawAnalysisSchema } from "./output-validator";
import { SCOPE_ANALYSIS_TOOL } from "./prompts/scope-analysis-v1";
import type { AIAnalysisRawResponse, AIProvider } from "./provider";

const DEFAULT_TIMEOUT_MS = 15_000;

export class GeminiProvider implements AIProvider {
  readonly name = "gemini";
  private readonly apiKey: string;
  private readonly model: string;

  constructor(apiKey?: string, model?: string) {
    const env = getServerEnv();
    const resolvedKey = apiKey ?? env.geminiApiKey;
    if (!resolvedKey) {
      throw new ApiError(
        "SERVICE_UNAVAILABLE",
        503,
        "Google AI Studio (Gemini) API key is not configured on the server.",
      );
    }
    this.apiKey = resolvedKey;
    this.model = model ?? env.geminiModel;
  }

  async analyseScope(params: {
    request: string;
    systemPrompt: string;
    userPrompt: string;
    signal?: AbortSignal;
  }): Promise<AIAnalysisRawResponse> {
    const started = Date.now();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);
    const onParentAbort = () => controller.abort();
    params.signal?.addEventListener("abort", onParentAbort, { once: true });

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(this.model)}:generateContent`;
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": this.apiKey,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
                text: `${params.systemPrompt}\n\nReturn ONLY valid JSON matching this schema:\n${JSON.stringify(SCOPE_ANALYSIS_TOOL.input_schema)}`,
              },
            ],
          },
          contents: [{ role: "user", parts: [{ text: params.userPrompt }] }],
          generationConfig: {
            temperature: 0,
            responseMimeType: "application/json",
          },
        }),
        signal: controller.signal,
      });

      clearTimeout(timeout);
      params.signal?.removeEventListener("abort", onParentAbort);

      if (!res.ok) {
        throw new ApiError(
          "AI_PROVIDER_ERROR",
          502,
          `Gemini returned status ${res.status}. Please try again.`,
        );
      }

      const data = (await res.json()) as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string }> };
        }>;
        usageMetadata?: {
          promptTokenCount?: number;
          candidatesTokenCount?: number;
          totalTokenCount?: number;
        };
      };

      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) {
        throw new ApiError(
          "AI_PROVIDER_ERROR",
          502,
          "Gemini did not return structured JSON output.",
        );
      }

      const payload = JSON.parse(text);
      if (!aiRawAnalysisSchema.safeParse(payload).success) {
        throw new ApiError(
          "AI_PROVIDER_ERROR",
          502,
          "Gemini returned output that did not match the required schema.",
        );
      }
      const usage = data.usageMetadata;

      return {
        payload,
        provider: this.name,
        model: this.model,
        durationMs: Date.now() - started,
        tokenUsage: usage
          ? {
              inputTokens: usage.promptTokenCount ?? 0,
              outputTokens: usage.candidatesTokenCount ?? 0,
              totalTokens: usage.totalTokenCount ?? 0,
            }
          : null,
      };
    } catch (err) {
      clearTimeout(timeout);
      params.signal?.removeEventListener("abort", onParentAbort);
      if (err instanceof ApiError) throw err;
      if (err instanceof Error && err.name === "AbortError") {
        throw new ApiError(
          "AI_TIMEOUT",
          504,
          "The Gemini analysis timed out or was cancelled.",
        );
      }
      throw new ApiError(
        "AI_PROVIDER_ERROR",
        502,
        "Gemini failed to complete the analysis. Please try again.",
      );
    }
  }
}
