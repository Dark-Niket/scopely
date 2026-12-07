import { z } from "zod";
import {
  BRIEF_FIELD_IDS,
  FINDING_CATEGORIES,
  FINDING_STATUSES,
  QUESTION_PRIORITIES,
  type AnalysisMetadata,
  type AnalysisResult,
  type BriefField,
  type BriefFieldId,
  type ClarificationQuestion,
  type Deliverable,
  type Finding,
} from "@/types/analysis";
import { validateAnalysisResult } from "@/services/analysis/verify";
import { ApiError } from "@/server/http/errors";

const rawFindingSchema = z.object({
  id: z.string().trim().min(1).max(64),
  status: z.enum(FINDING_STATUSES),
  statement: z.string().trim().min(1).max(500),
  detail: z
    .string()
    .nullable()
    .optional()
    .transform((v) => v?.trim() ?? ""),
  quote: z.string().nullable(),
  category: z.enum(FINDING_CATEGORIES),
});

const rawQuestionSchema = z.object({
  id: z.string().trim().min(1).max(64),
  priority: z.enum(QUESTION_PRIORITIES),
  question: z.string().trim().min(1).max(500),
  reason: z.string().trim().min(1).max(500),
  relatedFindingId: z.string().trim().min(1).max(64).nullable(),
  label: z.string().trim().min(1).max(160),
});

const rawBriefFieldSchema = z.object({
  id: z.enum(BRIEF_FIELD_IDS),
  label: z.string().trim().min(1).max(100),
  value: z
    .string()
    .nullable()
    .optional()
    .transform((v) => v?.trim() || "To be confirmed."),
  status: z.enum(["confirmed", "partial", "unclear", "missing"]),
  statusLabel: z.string().trim().min(1).max(64),
});

const rawDeliverableSchema = z.object({
  id: z.string().trim().min(1).max(64),
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().min(1).max(500),
  group: z.enum(["confirmed", "pending"]),
  pendingLabel: z.enum(["Confirmed", "Pending", "To be confirmed"]),
});

export const aiRawAnalysisSchema = z.object({
  projectTitle: z.string().trim().min(1).max(200),
  findings: z.array(rawFindingSchema).min(1).max(50),
  questions: z.array(rawQuestionSchema).max(30),
  brief: z.array(rawBriefFieldSchema).min(1).max(10),
  deliverables: z.array(rawDeliverableSchema).max(30),
  defaultChecked: z.array(z.string().trim().min(1)).max(30),
});

const DEFAULT_BRIEF_LABELS: Record<BriefFieldId, string> = {
  overview: "Project Overview",
  objectives: "Project Objectives",
  audience: "Target Audience",
  deliverables: "Scope & Deliverables",
  features: "Features & Functionality",
  constraints: "Technical Constraints",
  timeline: "Timeline & Deadlines",
  responsibilities: "Responsibilities",
  acceptance: "Acceptance Criteria",
  decisions: "Outstanding Decisions",
};

function normaliseBriefFields(rawBrief: z.infer<typeof rawBriefFieldSchema>[]): BriefField[] {
  const byId = new Map<BriefFieldId, BriefField>();
  for (const field of rawBrief) {
    byId.set(field.id, field);
  }
  return BRIEF_FIELD_IDS.map((id) => {
    const existing = byId.get(id);
    if (existing) return existing;
    return {
      id,
      label: DEFAULT_BRIEF_LABELS[id],
      value: "To be confirmed.",
      status: "missing",
      statusLabel: "To be confirmed",
    };
  });
}

export interface ValidatedAnalysisOutput {
  result: AnalysisResult;
  rejectedFindingCount: number;
}

/**
 * Step 7: Strict schema validation + verbatim quotation verification.
 * Never trusts raw model output; rejects fabricated quotes and normalises missing fields.
 */
export function validateAndBuildAnalysisResult(params: {
  id: string;
  projectId?: string;
  request: string;
  createdAt: string;
  rawPayload: unknown;
  metadata: AnalysisMetadata;
  overrideTitle?: string;
}): ValidatedAnalysisOutput {
  const parsed = aiRawAnalysisSchema.safeParse(params.rawPayload);
  if (!parsed.success) {
    throw new ApiError(
      "AI_PROVIDER_ERROR",
      502,
      "AI output did not match the required structured schema.",
    );
  }

  const data = parsed.data;
  const seenFindingIds = new Set<string>();
  const verifiedFindings: Finding[] = [];
  let rejectedFindingCount = 0;

  for (const item of data.findings) {
    if (seenFindingIds.has(item.id)) continue;

    if (item.status === "missing") {
      seenFindingIds.add(item.id);
      verifiedFindings.push({
        id: item.id,
        status: "missing",
        statement: item.statement,
        detail: item.detail || undefined,
        quote: null,
        evidence: { quote: null, verified: true },
        category: item.category,
      });
      continue;
    }

    // Confirmed or unclear findings MUST carry a verbatim substring of params.request
    const quote = item.quote?.trim() ?? "";
    if (quote.length < 2 || !params.request.includes(quote)) {
      rejectedFindingCount += 1;
      continue;
    }

    seenFindingIds.add(item.id);
    verifiedFindings.push({
      id: item.id,
      status: item.status,
      statement: item.statement,
      detail: item.detail || undefined,
      quote,
      evidence: { quote, verified: true },
      category: item.category,
    });
  }

  const hadNonMissingInput = data.findings.some((f) => f.status !== "missing");
  const hasVerifiedNonMissing = verifiedFindings.some(
    (f) => f.status !== "missing",
  );

  if (
    verifiedFindings.length === 0 ||
    (hadNonMissingInput && !hasVerifiedNonMissing)
  ) {
    throw new ApiError(
      "AI_PROVIDER_ERROR",
      502,
      "AI analysis failed quotation verification. Please try again.",
    );
  }

  const seenQuestionIds = new Set<string>();
  const questions: ClarificationQuestion[] = [];
  for (const q of data.questions) {
    if (seenQuestionIds.has(q.id)) continue;
    seenQuestionIds.add(q.id);
    questions.push({
      ...q,
      relatedFindingId:
        q.relatedFindingId && seenFindingIds.has(q.relatedFindingId)
          ? q.relatedFindingId
          : null,
      reviewStatus: "open",
    });
  }

  const seenDeliverableIds = new Set<string>();
  const deliverables: Deliverable[] = [];
  for (const d of data.deliverables) {
    if (seenDeliverableIds.has(d.id)) continue;
    seenDeliverableIds.add(d.id);
    deliverables.push(d);
  }

  const defaultChecked = Array.from(
    new Set(data.defaultChecked.filter((id) => seenDeliverableIds.has(id))),
  );

  const result: AnalysisResult = {
    id: params.id,
    projectId: params.projectId,
    projectTitle: params.overrideTitle?.trim() || data.projectTitle,
    request: params.request,
    createdAt: params.createdAt,
    engine: "ai",
    source: "ai",
    metadata: params.metadata,
    findings: verifiedFindings,
    questions,
    brief: normaliseBriefFields(data.brief),
    deliverables,
    defaultChecked,
  };

  const problems = validateAnalysisResult(result);
  if (problems.length > 0) {
    throw new ApiError(
      "AI_PROVIDER_ERROR",
      502,
      "Validated AI analysis failed domain consistency checks.",
    );
  }

  return { result, rejectedFindingCount };
}
