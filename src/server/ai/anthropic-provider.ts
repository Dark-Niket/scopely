import "server-only";

import Anthropic from "@anthropic-ai/sdk";
import { ApiError } from "@/server/http/errors";
import { getServerEnv } from "@/server/config/env";
import type { AIAnalysisRawResponse, AIProvider } from "./provider";
import { SCOPE_ANALYSIS_TOOL } from "./prompts/scope-analysis-v1";

const DEFAULT_TIMEOUT_MS = 30_000;
const MAX_RETRIES = 2;

function isTransientError(err: unknown): boolean {
  if (err instanceof Anthropic.APIError) {
    return err.status === 429 || (err.status !== undefined && err.status >= 500);
  }
  if (err instanceof Error && err.name === "AbortError") {
    return false;
  }
  return false;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class AnthropicProvider implements AIProvider {
  readonly name = "anthropic";
  private readonly client: Anthropic;
  private readonly model: string;

  constructor(apiKey?: string, model?: string) {
    const env = getServerEnv();
    const resolvedKey = apiKey ?? env.anthropicApiKey;
    if (!resolvedKey) {
      throw new ApiError(
        "SERVICE_UNAVAILABLE",
        503,
        "AI provider credentials are not configured on the server.",
      );
    }
    this.client = new Anthropic({
      apiKey: resolvedKey,
      timeout: DEFAULT_TIMEOUT_MS,
      maxRetries: 0, // Managed explicitly below for predictable backoff
    });
    this.model = model ?? env.anthropicModel;
  }

  async analyseScope(params: {
    request: string;
    systemPrompt: string;
    userPrompt: string;
    signal?: AbortSignal;
  }): Promise<AIAnalysisRawResponse> {
    const started = Date.now();
    let lastError: unknown;

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
      if (params.signal?.aborted) {
        throw new ApiError("AI_TIMEOUT", 504, "Analysis request was cancelled.");
      }

      try {
        const message = await this.client.messages.create(
          {
            model: this.model,
            max_tokens: 4096,
            system: params.systemPrompt,
            messages: [{ role: "user", content: params.userPrompt }],
            tools: [SCOPE_ANALYSIS_TOOL],
            tool_choice: { type: "tool", name: SCOPE_ANALYSIS_TOOL.name },
          },
          { signal: params.signal },
        );

        const toolBlock = message.content.find(
          (block) =>
            block.type === "tool_use" &&
            block.name === SCOPE_ANALYSIS_TOOL.name,
        );

        if (!toolBlock || toolBlock.type !== "tool_use") {
          throw new ApiError(
            "AI_PROVIDER_ERROR",
            502,
            "AI provider did not return structured analysis output.",
          );
        }

        const inputTokens = message.usage?.input_tokens ?? 0;
        const outputTokens = message.usage?.output_tokens ?? 0;

        return {
          payload: toolBlock.input,
          provider: this.name,
          model: message.model ?? this.model,
          durationMs: Date.now() - started,
          tokenUsage: {
            inputTokens,
            outputTokens,
            totalTokens: inputTokens + outputTokens,
          },
        };
      } catch (err) {
        lastError = err;
        if (err instanceof ApiError) throw err;

        if (err instanceof Error && err.name === "AbortError") {
          throw new ApiError(
            "AI_TIMEOUT",
            504,
            "The AI analysis timed out or was cancelled.",
          );
        }

        if (attempt < MAX_RETRIES && isTransientError(err)) {
          await sleep(500 * 3 ** attempt);
          continue;
        }
        break;
      }
    }

    if (lastError instanceof Anthropic.APIConnectionTimeoutError) {
      throw new ApiError(
        "AI_TIMEOUT",
        504,
        "The AI provider timed out while analysing the request.",
      );
    }

    throw new ApiError(
      "AI_PROVIDER_ERROR",
      502,
      "The AI provider failed to complete the analysis. Please try again.",
    );
  }
}
