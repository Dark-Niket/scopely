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

const GROQ_SCHEMA_INSTRUCTIONS = `You MUST return ONLY a single valid JSON object (no preamble, no explanation, no markdown code fences) matching this exact structure:
{
  "projectTitle": "string (1-200 chars)",
  "findings": [
    {
      "id": "string (e.g. f1)",
      "status": "confirmed" | "unclear" | "missing",
      "statement": "string (1-500 chars)",
      "detail": "string (optional, empty string if none)",
      "quote": "string (verbatim substring of original request for confirmed/unclear, or null for missing)",
      "category": "deliverable" | "constraint" | "timeline" | "budget" | "audience" | "technical" | "ownership" | "other"
    }
  ],
  "questions": [
    {
      "id": "string (e.g. q1)",
      "priority": "high" | "medium" | "low",
      "question": "string (1-500 chars)",
      "reason": "string (1-500 chars)",
      "relatedFindingId": "string | null",
      "label": "string (1-160 chars)"
    }
  ],
  "brief": [
    {
      "id": "overview" | "objectives" | "scope" | "timeline" | "budget" | "constraints",
      "label": "string (1-100 chars)",
      "value": "string (or 'To be confirmed.')",
      "status": "confirmed" | "partial" | "unclear" | "missing",
      "statusLabel": "string (1-64 chars)"
    }
  ],
  "deliverables": [
    {
      "id": "string (e.g. d1)",
      "title": "string (1-200 chars)",
      "description": "string (1-500 chars)",
      "group": "confirmed" | "pending",
      "pendingLabel": "Confirmed" | "Pending" | "To be confirmed"
    }
  ],
  "defaultChecked": ["string (deliverable ids)"]
}`;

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
      responseFormatJsonObject: true,
    });
  }

  analyseScope(params: {
    request: string;
    systemPrompt: string;
    userPrompt: string;
    signal?: AbortSignal;
  }): Promise<AIAnalysisRawResponse> {
    return this.inner.analyseScope({
      ...params,
      systemPrompt: `${params.systemPrompt}\n\n${GROQ_SCHEMA_INSTRUCTIONS}`,
    });
  }
}
