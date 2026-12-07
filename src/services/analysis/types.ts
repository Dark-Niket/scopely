import type { AnalysisResult } from "@/types/analysis";

/**
 * The only seam Phase 2 needs. `analyse` is async in Phase 1 even though the
 * mock resolves immediately, so a network-backed implementation can replace it
 * without changing any caller.
 */
export interface AnalysisService {
  analyse(
    input: string,
    options?: { signal?: AbortSignal },
  ): Promise<AnalysisResult>;
}
