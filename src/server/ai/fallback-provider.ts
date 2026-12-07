import "server-only";

import { getServerEnv } from "@/server/config/env";
import { ApiError } from "@/server/http/errors";
import { logEvent } from "@/server/security/logger";
import { GeminiProvider } from "./gemini-provider";
import { GroqProvider } from "./groq-provider";
import { OpenRouterProvider } from "./openrouter-provider";
import { AnthropicProvider } from "./anthropic-provider";
import type { AIAnalysisRawResponse, AIProvider } from "./provider";

export const DEFAULT_OPENROUTER_FREE_MODELS = [
  "openrouter/free",
  "meta-llama/llama-3.3-70b-instruct:free",
];

export const DEFAULT_GROQ_FREE_MODELS = [
  "openai/gpt-oss-120b",
  "openai/gpt-oss-20b",
  "qwen/qwen3.8-27b",
];

export const DEFAULT_GEMINI_MODELS = [
  "gemini-2.5-flash",
  "gemini-2.0-flash",
];

function isFailoverEligible(err: unknown): boolean {
  if (err instanceof ApiError) {
    return (
      err.code === "RATE_LIMITED" ||
      err.code === "AI_PROVIDER_ERROR" ||
      err.code === "AI_TIMEOUT" ||
      err.code === "SERVICE_UNAVAILABLE"
    );
  }
  return true;
}

export interface ProviderCandidate {
  label: string;
  provider: AIProvider;
}

/**
 * Seamlessly fails over across free models and configured AI providers
 * whenever a model or provider hits rate limits, quota, or transient errors.
 * Never silently falls back to mock data.
 */
export class FallbackAIProvider implements AIProvider {
  readonly name = "fallback-chain";
  private readonly candidates: ProviderCandidate[];

  constructor(candidates: ProviderCandidate[]) {
    this.candidates = candidates;
  }

  async analyseScope(params: {
    request: string;
    systemPrompt: string;
    userPrompt: string;
    signal?: AbortSignal;
    validate?: (raw: AIAnalysisRawResponse) => void;
  }): Promise<AIAnalysisRawResponse> {
    if (this.candidates.length === 0) {
      throw new ApiError(
        "SERVICE_UNAVAILABLE",
        503,
        "No AI providers are configured on the server.",
      );
    }

    let lastError: unknown;
    for (let i = 0; i < this.candidates.length; i += 1) {
      const candidate = this.candidates[i]!;
      if (params.signal?.aborted) {
        throw new ApiError("AI_TIMEOUT", 504, "Analysis request was cancelled.");
      }

      try {
        const raw = await candidate.provider.analyseScope(params);
        params.validate?.(raw);
        return raw;
      } catch (err) {
        lastError = err;
        const hasNext = i < this.candidates.length - 1;
        if (!hasNext || !isFailoverEligible(err)) {
          throw err;
        }
        logEvent({
          level: "warn",
          event: "ai_provider_failover",
          meta: {
            failedCandidate: candidate.label,
            nextCandidate: this.candidates[i + 1]!.label,
            errorCode: err instanceof ApiError ? err.code : "UNKNOWN",
          },
        });
      }
    }

    if (lastError instanceof ApiError) throw lastError;
    throw new ApiError(
      "AI_PROVIDER_ERROR",
      502,
      "All configured AI providers reached limits or failed. Please try again.",
    );
  }
}

export function buildDefaultFailoverChain(): ProviderCandidate[] {
  const env = getServerEnv();
  const candidates: ProviderCandidate[] = [];

  if (env.openrouterApiKey) {
    const models = Array.from(
      new Set([env.openrouterModel, ...DEFAULT_OPENROUTER_FREE_MODELS]),
    ).filter((m) => m === "openrouter/free" || m.endsWith(":free"));

    for (const model of models) {
      candidates.push({
        label: `openrouter:${model}`,
        provider: new OpenRouterProvider(env.openrouterApiKey, model, true),
      });
    }
  }

  if (env.groqApiKey) {
    const models = Array.from(
      new Set([env.groqModel, ...DEFAULT_GROQ_FREE_MODELS]),
    );
    for (const model of models) {
      candidates.push({
        label: `groq:${model}`,
        provider: new GroqProvider(env.groqApiKey, model),
      });
    }
  }

  if (env.geminiApiKey) {
    const models = Array.from(
      new Set([env.geminiModel, ...DEFAULT_GEMINI_MODELS]),
    );
    for (const model of models) {
      candidates.push({
        label: `gemini:${model}`,
        provider: new GeminiProvider(env.geminiApiKey, model),
      });
    }
  }

  if (env.anthropicApiKey) {
    candidates.push({
      label: `anthropic:${env.anthropicModel}`,
      provider: new AnthropicProvider(env.anthropicApiKey, env.anthropicModel),
    });
  }

  return candidates;
}
