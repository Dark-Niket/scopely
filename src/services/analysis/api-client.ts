import type {
  AnalysisResult,
  BriefFieldId,
  QuestionReviewStatus,
} from "@/types/analysis";
import type { AnalysisService } from "./types";

export class ApiClientError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(code: string, status: number, message: string) {
    super(message);
    this.name = "ApiClientError";
    this.code = code;
    this.status = status;
  }
}

async function parseApiResponse<T>(res: Response): Promise<T> {
  let body: { data?: T; error?: { code?: string; message?: string } } | null =
    null;
  try {
    body = (await res.json()) as {
      data?: T;
      error?: { code?: string; message?: string };
    };
  } catch {
    body = null;
  }

  if (!res.ok || !body || body.data === undefined) {
    throw new ApiClientError(
      body?.error?.code ?? "API_ERROR",
      res.status,
      body?.error?.message ??
        `Request failed with status ${res.status}. Please try again.`,
    );
  }

  return body.data;
}

/**
 * Network-backed AnalysisService calling /api/v1/analyses.
 * Never falls back silently to MockAnalysisService on failure.
 */
export class ApiAnalysisService implements AnalysisService {
  async analyse(
    input: string,
    options?: { signal?: AbortSignal },
  ): Promise<AnalysisResult> {
    const res = await fetch("/api/v1/analyses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ request: input }),
      signal: options?.signal,
    });
    return parseApiResponse<AnalysisResult>(res);
  }
}

export async function syncFindingEdit(
  projectId: string,
  findingId: string,
  statement: string,
): Promise<void> {
  const res = await fetch(`/api/v1/projects/${projectId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ findingId, statement }),
  });
  await parseApiResponse<{ updated: boolean }>(res);
}

export async function syncBriefEdit(
  projectId: string,
  payload: { title?: string; fields: Partial<Record<BriefFieldId, string>> },
): Promise<void> {
  const res = await fetch(`/api/v1/projects/${projectId}/brief`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  await parseApiResponse<{ title: string }>(res);
}

export async function syncDeliverableStatus(
  projectId: string,
  deliverableId: string,
  isCompleted: boolean,
): Promise<void> {
  const res = await fetch(
    `/api/v1/projects/${projectId}/deliverables/${deliverableId}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isCompleted }),
    },
  );
  await parseApiResponse<{ updated: boolean }>(res);
}

export async function syncQuestionReview(
  projectId: string,
  questionId: string,
  reviewStatus: QuestionReviewStatus,
  clientAnswer?: string | null,
): Promise<void> {
  const payload: {
    reviewStatus: QuestionReviewStatus;
    clientAnswer?: string | null;
  } = { reviewStatus };
  if (clientAnswer !== undefined) {
    payload.clientAnswer = clientAnswer;
  }
  const res = await fetch(
    `/api/v1/projects/${projectId}/questions/${questionId}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
  );
  await parseApiResponse<{ updated: boolean }>(res);
}

export async function deleteProject(projectId: string): Promise<void> {
  const res = await fetch(`/api/v1/projects/${projectId}`, {
    method: "DELETE",
  });
  await parseApiResponse<{ deleted: boolean }>(res);
}

export interface RemoteProjectSummary {
  id: string;
  title: string;
  status: string;
  latestAnalysisId: string | null;
  createdAt: string;
  updatedAt: string;
}

export async function fetchProjects(): Promise<RemoteProjectSummary[]> {
  const res = await fetch("/api/v1/projects", { cache: "no-store" });
  return parseApiResponse<RemoteProjectSummary[]>(res);
}

export async function fetchProjectAnalysis(
  projectId: string,
): Promise<{ project: RemoteProjectSummary; analysis: AnalysisResult | null }> {
  const res = await fetch(`/api/v1/projects/${projectId}`, {
    cache: "no-store",
  });
  return parseApiResponse<{
    project: RemoteProjectSummary;
    analysis: AnalysisResult | null;
  }>(res);
}
