import "server-only";

import { getServerEnv } from "@/server/config/env";
import { ApiError } from "@/server/http/errors";
import { OpenAICompatProvider } from "./openai-compat-provider";
import type { AIAnalysisRawResponse, AIProvider } from "./provider";

export const GROQ_FREE_TIER_MODELS = new Set([
  "openai/gpt-oss-120b",
  "openai/gpt-oss-20b",
  "qwen/qwen3.8-27b",
  "allam-2-7b",
  "llama-3.3-70b-versatile",
  "llama-3.1-8b-instant",
  "mixtral-8x7b-32768",
  "gemma2-9b-it",
]);

export class GroqProvider implements AIProvider {
  readonly name = "groq";
  private readonly inner: OpenAICompatProvider;

  constructor(apiKey?: string, model?: string) {
    const env = getServerEnv();
    const resolvedKey = apiKey ?? env.groqApiKey;
    if (!resolvedKey) {
      throw new ApiError(
        "SERVICE_UNAVAILABLE",
        503,
        "Groq API key is not configured on the server.",
      );
    }

    const resolvedModel = model ?? env.groqModel;
    if (!GROQ_FREE_TIER_MODELS.has(resolvedModel)) {
      throw new ApiError(
        "VALIDATION_ERROR",
        400,
        `Groq is restricted to free-tier models only (${Array.from(GROQ_FREE_TIER_MODELS).join(", ")}).`,
      );
    }

    this.inner = new OpenAICompatProvider({
      providerName: this.name,
      endpointUrl: "https://api.groq.com/openai/v1/chat/completions",
      apiKey: resolvedKey,
      model: resolvedModel,
    });
  }

  analyseScope(params: {
    request: string;
    systemPrompt: string;
    userPrompt: string;
    signal?: AbortSignal;
  }): Promise<AIAnalysisRawResponse> {
    return this.inner.analyseScope(params);
  }
}
