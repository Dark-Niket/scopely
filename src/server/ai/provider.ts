import "server-only";

export interface AIAnalysisRawResponse {
  payload: unknown;
  provider: string;
  model: string;
  durationMs: number;
  tokenUsage: {
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
  } | null;
}

export interface AIProvider {
  readonly name: string;
  analyseScope(params: {
    request: string;
    systemPrompt: string;
    userPrompt: string;
    signal?: AbortSignal;
    validate?: (raw: AIAnalysisRawResponse) => void;
  }): Promise<AIAnalysisRawResponse>;
}
