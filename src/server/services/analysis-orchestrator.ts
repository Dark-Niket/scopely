import "server-only";

import { randomUUID } from "node:crypto";
import { normaliseWhitespace } from "@/lib/utils";
import { validateRequest } from "@/lib/validation";
import { ApiError } from "@/server/http/errors";
import { runScopeAnalysisPipeline } from "@/server/ai/pipeline";
import { PROMPT_VERSION } from "@/server/ai/prompts/scope-analysis-v1";
import { isDatabaseConfigured } from "@/server/db";
import {
  computeRequestHash,
  findCachedAnalysis,
  saveNewProjectAnalysis,
} from "@/server/db/repositories/analysis-repo";
import type { AnalysisResult } from "@/types/analysis";

export interface OrchestrateAnalysisResult {
  analysis: AnalysisResult;
  cached: boolean;
  persisted: boolean;
  rejectedFindingCount: number;
}

export async function orchestrateAnalysis(params: {
  sessionId: string;
  rawRequest: string;
  projectTitle?: string;
  forceRefresh?: boolean;
  signal?: AbortSignal;
}): Promise<OrchestrateAnalysisResult> {
  const validation = validateRequest(params.rawRequest);
  if (!validation.ok) {
    throw new ApiError(
      "VALIDATION_ERROR",
      400,
      validation.error ?? "Invalid project request.",
    );
  }

  const normalisedRequest = normaliseWhitespace(validation.value);
  const requestHash = computeRequestHash(normalisedRequest, PROMPT_VERSION);
  const dbReady = isDatabaseConfigured();

  if (dbReady && !params.forceRefresh) {
    const cached = await findCachedAnalysis({
      sessionId: params.sessionId,
      requestHash,
    });
    if (cached) {
      return {
        analysis: cached,
        cached: true,
        persisted: true,
        rejectedFindingCount: 0,
      };
    }
  }

  const projectId = randomUUID();
  const analysisId = randomUUID();

  const { analysis, rejectedFindingCount } = await runScopeAnalysisPipeline({
    rawRequest: normalisedRequest,
    projectTitle: params.projectTitle,
    analysisId,
    projectId: dbReady ? projectId : undefined,
    signal: params.signal,
  });

  if (dbReady) {
    const saved = await saveNewProjectAnalysis({
      sessionId: params.sessionId,
      requestHash,
      analysis,
    });
    return {
      analysis: saved,
      cached: false,
      persisted: true,
      rejectedFindingCount,
    };
  }

  return {
    analysis,
    cached: false,
    persisted: false,
    rejectedFindingCount,
  };
}
