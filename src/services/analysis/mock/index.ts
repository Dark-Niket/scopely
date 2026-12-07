import { hashString, normaliseForMatch, normaliseWhitespace } from "@/lib/utils";
import type { AnalysisResult } from "@/types/analysis";
import {
  SAMPLE_REQUESTS,
  createCeramicsStoreAnalysis,
  createCoffeeShopAnalysis,
  createFitnessAppAnalysis,
} from "@/mocks/samples";
import type { AnalysisService } from "../types";
import { createGenericAnalysis } from "./generic-analyser";
import { validateAnalysisResult } from "../verify";

function sampleFactory(id: string):
  | ((request: string, createdAt?: string) => AnalysisResult)
  | null {
  switch (id) {
    case "sample-coffee":
      return createCoffeeShopAnalysis;
    case "sample-fitness":
      return createFitnessAppAnalysis;
    case "sample-ceramics":
      return createCeramicsStoreAnalysis;
    default:
      return null;
  }
}

function uniqueId(base: string, request: string, createdAt: string): string {
  return `${base}-${hashString(`${request}|${createdAt}`).slice(0, 8)}`;
}

function withUniqueId(
  result: AnalysisResult,
  request: string,
  createdAt: string,
): AnalysisResult {
  return {
    ...result,
    id: uniqueId(result.id, request, createdAt),
    request,
    createdAt,
  };
}

function assertValid(result: AnalysisResult): AnalysisResult {
  const problems = validateAnalysisResult(result);
  if (problems.length > 0) {
    if (process.env.NODE_ENV !== "production") {
      throw new Error(
        `Analysis violated domain invariants:\n${problems.join("\n")}`,
      );
    }
    // Production guard: never render or persist an invalid analysis. Drop only
    // the offending findings so the rest of the brief remains usable.
    const invalidIds = new Set(
      problems
        .map((problem) => problem.split(":")[0] ?? "")
        .filter((id) => id.length > 0),
    );
    return {
      ...result,
      findings: result.findings.filter(
        (finding) => !invalidIds.has(finding.id),
      ),
      questions: result.questions.filter(
        (question) =>
          question.relatedFindingId === null ||
          !invalidIds.has(question.relatedFindingId),
      ),
    };
  }
  return result;
}

/**
 * Phase 1 implementation. Deterministic, offline, and honest about what it is:
 * a rule-based extraction simulator, never a claim of AI understanding.
 */
export class MockAnalysisService implements AnalysisService {
  async analyse(input: string): Promise<AnalysisResult> {
    const request = normaliseWhitespace(input);
    const createdAt = new Date().toISOString();
    const normalised = normaliseForMatch(request);

    const matched = SAMPLE_REQUESTS.find(
      (sample) => normaliseForMatch(sample.request) === normalised,
    );

    if (matched) {
      const factory = sampleFactory(matched.id);
      if (factory) {
        const result = withUniqueId(factory(request, createdAt), request, createdAt);
        return assertValid(result);
      }
    }

    const generic = createGenericAnalysis(request, createdAt);
    return assertValid(withUniqueId(generic, request, createdAt));
  }
}

import { ApiAnalysisService } from "../api-client";

let instance: AnalysisService | null = null;

export function isMockModeEnabled(): boolean {
  if (process.env.NEXT_PUBLIC_ANALYSIS_MODE === "mock") return true;
  if (process.env.NEXT_PUBLIC_ANALYSIS_MODE === "api") return false;
  return process.env.NODE_ENV === "test";
}

export function getAnalysisService(): AnalysisService {
  if (!instance) {
    instance = isMockModeEnabled()
      ? new MockAnalysisService()
      : new ApiAnalysisService();
  }
  return instance;
}
