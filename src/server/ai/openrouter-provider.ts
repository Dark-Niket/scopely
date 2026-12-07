import "server-only";

import { getServerEnv } from "@/server/config/env";
import { ApiError } from "@/server/http/errors";
import { OpenAICompatProvider } from "./openai-compat-provider";
import type { AIAnalysisRawResponse, AIProvider } from "./provider";

export class OpenRouterProvider implements AIProvider {
  readonly name = "openrouter";
  private readonly inner: OpenAICompatProvider;

  constructor(apiKey?: string, model?: string, freeOnly?: boolean) {
    const env = getServerEnv();
    const resolvedKey = apiKey ?? env.openrouterApiKey;
    if (!resolvedKey) {
      throw new ApiError(
        "SERVICE_UNAVAILABLE",
        503,
        "OpenRouter API key is not configured on the server.",
      );
    }

    const resolvedModel = model ?? env.openrouterModel;
    const enforceFree = freeOnly ?? env.openrouterFreeOnly;
    const isFreeModel =
      resolvedModel === "openrouter/free" || resolvedModel.endsWith(":free");
    if (enforceFree && !isFreeModel) {
      throw new ApiError(
        "VALIDATION_ERROR",
        400,
        "OpenRouter is configured for free models only (model must be 'openrouter/free' or end with ':free').",
      );
    }

    this.inner = new OpenAICompatProvider({
      providerName: this.name,
      endpointUrl: "https://openrouter.ai/api/v1/chat/completions",
      apiKey: resolvedKey,
      model: resolvedModel,
      extraHeaders: {
        "X-Title": "Scopely Scope Clarifier",
      },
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
