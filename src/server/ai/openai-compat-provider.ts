import "server-only";

import { ApiError } from "@/server/http/errors";
import { aiRawAnalysisSchema } from "./output-validator";
import { SCOPE_ANALYSIS_TOOL } from "./prompts/scope-analysis-v1";
import type { AIAnalysisRawResponse, AIProvider } from "./provider";

const DEFAULT_TIMEOUT_MS = 12_000;
const MAX_RETRIES = 0;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function sanitiseJsonText(text: string): string {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced?.[1]) {
    return fenced[1].trim();
  }
  return trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

function extractJsonObject(text: string): unknown {
  const cleaned = sanitiseJsonText(text);
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error("No valid JSON object found in model output.");
  }
}

export interface OpenAICompatConfig {
  providerName: string;
  endpointUrl: string;
  apiKey: string;
  model: string;
  useTools?: boolean;
  responseFormatJsonObject?: boolean;
  extraHeaders?: Record<string, string>;
}

/**
 * Shared provider adapter for OpenAI-compatible Chat Completions APIs
 * (OpenRouter, Groq). Enforces timeouts, retries, and structured tool output.
 */
export class OpenAICompatProvider implements AIProvider {
  readonly name: string;
  private readonly config: OpenAICompatConfig;

  constructor(config: OpenAICompatConfig) {
    this.name = config.providerName;
    this.config = config;
  }

  async analyseScope(params: {
    request: string;
    systemPrompt: string;
    userPrompt: string;
    signal?: AbortSignal;
  }): Promise<AIAnalysisRawResponse> {
    const started = Date.now();
    let lastStatus: number | undefined;

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
      if (params.signal?.aborted) {
        throw new ApiError("AI_TIMEOUT", 504, "Analysis request was cancelled.");
      }

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);
      const onParentAbort = () => controller.abort();
      params.signal?.addEventListener("abort", onParentAbort, { once: true });

      try {
        const res = await fetch(this.config.endpointUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${this.config.apiKey}`,
            ...this.config.extraHeaders,
          },
          body: JSON.stringify({
            model: this.config.model,
            temperature: 0,
            messages: [
              {
                role: "system",
                content: this.config.useTools
                  ? `${params.systemPrompt}\n\nAlways call the submit_scope_analysis function.`
                  : `${params.systemPrompt}\n\nReturn ONLY a valid JSON object (no markdown fences, no commentary) matching this JSON schema:\n${JSON.stringify(SCOPE_ANALYSIS_TOOL.input_schema)}`,
              },
              { role: "user", content: params.userPrompt },
            ],
            ...(this.config.responseFormatJsonObject
              ? { response_format: { type: "json_object" } }
              : {}),
            ...(this.config.useTools
              ? {
                  tools: [
                    {
                      type: "function",
                      function: {
                        name: SCOPE_ANALYSIS_TOOL.name,
                        description: SCOPE_ANALYSIS_TOOL.description,
                        parameters: SCOPE_ANALYSIS_TOOL.input_schema,
                      },
                    },
                  ],
                  tool_choice: {
                    type: "function",
                    function: { name: SCOPE_ANALYSIS_TOOL.name },
                  },
                }
              : {}),
          }),
          signal: controller.signal,
        });

        clearTimeout(timeout);
        params.signal?.removeEventListener("abort", onParentAbort);

        if (res.status === 429 || res.status >= 500) {
          lastStatus = res.status;
          if (attempt < MAX_RETRIES) {
            await sleep(500 * 3 ** attempt);
            continue;
          }
          throw new ApiError(
            "AI_PROVIDER_ERROR",
            502,
            `${this.name} returned status ${res.status}. Please try again.`,
          );
        }

        if (!res.ok) {
          throw new ApiError(
            "AI_PROVIDER_ERROR",
            502,
            `${this.name} rejected the request (status ${res.status}).`,
          );
        }

        const data = (await res.json()) as {
          model?: string;
          choices?: Array<{
            message?: {
              content?: string | null;
              tool_calls?: Array<{
                function?: { name?: string; arguments?: string };
              }>;
            };
          }>;
          usage?: {
            prompt_tokens?: number;
            completion_tokens?: number;
            total_tokens?: number;
          };
        };

        const message = data.choices?.[0]?.message;
        const toolArgs = message?.tool_calls?.[0]?.function?.arguments;
        let payload: unknown;

        if (toolArgs) {
          payload = JSON.parse(toolArgs);
        } else if (message?.content) {
          payload = extractJsonObject(message.content);
        } else {
          throw new ApiError(
            "AI_PROVIDER_ERROR",
            502,
            `${this.name} did not return structured analysis output.`,
          );
        }

        if (!aiRawAnalysisSchema.safeParse(payload).success) {
          throw new ApiError(
            "AI_PROVIDER_ERROR",
            502,
            `${this.name} returned output that did not match the required schema.`,
          );
        }

        return {
          payload,
          provider: this.name,
          model: data.model ?? this.config.model,
          durationMs: Date.now() - started,
          tokenUsage: data.usage
            ? {
                inputTokens: data.usage.prompt_tokens ?? 0,
                outputTokens: data.usage.completion_tokens ?? 0,
                totalTokens: data.usage.total_tokens ?? 0,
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
            "The AI analysis timed out or was cancelled.",
          );
        }
        if (attempt < MAX_RETRIES) {
          await sleep(500 * 3 ** attempt);
          continue;
        }
      }
    }

    throw new ApiError(
      "AI_PROVIDER_ERROR",
      502,
      `${this.name} failed to complete the analysis${lastStatus ? ` (status ${lastStatus})` : ""}.`,
    );
  }
}
