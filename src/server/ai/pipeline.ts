import "server-only";

import { randomUUID } from "node:crypto";
import { validateRequest } from "@/lib/validation";
import { normaliseWhitespace } from "@/lib/utils";
import { ApiError } from "@/server/http/errors";
import { getServerEnv } from "@/server/config/env";
import { MockAnalysisService } from "@/services/analysis/mock";
import type { AnalysisResult } from "@/types/analysis";
import { buildDefaultFailoverChain, FallbackAIProvider } from "./fallback-provider";
import type { AIProvider } from "./provider";
import {
  buildUserPrompt,
  PROMPT_VERSION,
  SYSTEM_PROMPT,
} from "./prompts/scope-analysis-v1";
import { validateAndBuildAnalysisResult } from "./output-validator";

export function getAIProvider(): AIProvider | null {
  const env = getServerEnv();
  if (env.aiProvider === "mock") {
    return null;
  }

  const candidates = buildDefaultFailoverChain();
  if (candidates.length === 0) {
    return null;
  }

  // Prioritise the explicitly selected provider first while keeping all other
  // configured free/AI Studio providers in the seamless failover chain.
  const preferredPrefix = `${env.aiProvider}:`;
  const ordered = [
    ...candidates.filter((c) => c.label.startsWith(preferredPrefix)),
    ...candidates.filter((c) => !c.label.startsWith(preferredPrefix)),
  ];

  return new FallbackAIProvider(ordered);
}

export interface PipelineOptions {
  rawRequest: string;
  projectTitle?: string;
  analysisId?: string;
  projectId?: string;
  provider?: AIProvider | null;
  signal?: AbortSignal;
}

export interface PipelineResult {
  analysis: AnalysisResult;
  rejectedFindingCount: number;
}

/**
 * 8-step structured scope analysis pipeline.
 */
export async function runScopeAnalysisPipeline(
  options: PipelineOptions,
): Promise<PipelineResult> {
  // Step 1 — Input validation
  const validation = validateRequest(options.rawRequest);
  if (!validation.ok) {
    throw new ApiError(
      "VALIDATION_ERROR",
      400,
      validation.error ?? "Invalid project request.",
    );
  }

  // Step 2 — Request normalisation (preserve exact wording)
  const request = normaliseWhitespace(validation.value);
  const createdAt = new Date().toISOString();
  const id = options.analysisId ?? randomUUID();

  const provider =
    options.provider !== undefined ? options.provider : getAIProvider();

  if (provider === null) {
    // Explicit mock mode configured via AI_PROVIDER=mock
    const mock = await new MockAnalysisService().analyse(request);
    return {
      analysis: {
        ...mock,
        id,
        projectId: options.projectId,
        projectTitle: options.projectTitle?.trim() || mock.projectTitle,
        createdAt,
        engine: "mock",
        source: "mock",
        metadata: {
          provider: "mock",
          model: "deterministic-rules-v1",
          promptVersion: PROMPT_VERSION,
          durationMs: 0,
          tokenUsage: null,
          cached: false,
        },
      },
      rejectedFindingCount: 0,
    };
  }

  // Steps 3–6 — Structured LLM extraction, ambiguity & missing detection
  const userPrompt = buildUserPrompt(request);
  const raw = await provider.analyseScope({
    request,
    systemPrompt: SYSTEM_PROMPT,
    userPrompt,
    signal: options.signal,
  });

  // Steps 7–8 — Strict schema + quotation verification
  const { result, rejectedFindingCount } = validateAndBuildAnalysisResult({
    id,
    projectId: options.projectId,
    request,
    createdAt,
    rawPayload: raw.payload,
    overrideTitle: options.projectTitle,
    metadata: {
      provider: raw.provider,
      model: raw.model,
      promptVersion: PROMPT_VERSION,
      durationMs: raw.durationMs,
      tokenUsage: raw.tokenUsage,
      cached: false,
    },
  });

  return { analysis: result, rejectedFindingCount };
}
