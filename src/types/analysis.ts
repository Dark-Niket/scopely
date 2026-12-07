/**
 * Domain types for Scopely analyses.
 *
 * The central product invariant lives here: a finding is exactly one of
 * confirmed, unclear, or missing. Confirmed and unclear findings must carry a
 * verbatim quote from the original request. Missing findings must not.
 */

export const FINDING_STATUSES = ["confirmed", "unclear", "missing"] as const;
export type FindingStatus = (typeof FINDING_STATUSES)[number];

export const FINDING_CATEGORIES = [
  "deliverable",
  "feature",
  "audience",
  "business",
  "constraint",
  "content",
  "timeline",
  "logistics",
  "acceptance",
] as const;
export type FindingCategory = (typeof FINDING_CATEGORIES)[number];

export interface FindingEvidence {
  quote: string | null;
  verified: boolean;
}

export interface Finding {
  id: string;
  status: FindingStatus;
  statement: string;
  detail?: string;
  quote: string | null;
  evidence?: FindingEvidence;
  category: FindingCategory;
}

export const QUESTION_PRIORITIES = ["high", "medium", "low"] as const;
export type QuestionPriority = (typeof QUESTION_PRIORITIES)[number];

export type QuestionReviewStatus = "open" | "sent" | "resolved" | "dismissed";

export interface ClarificationQuestion {
  id: string;
  priority: QuestionPriority;
  question: string;
  reason: string;
  relatedFindingId: string | null;
  label: string;
  reviewStatus?: QuestionReviewStatus;
  clientAnswer?: string | null;
}

export const BRIEF_FIELD_IDS = [
  "overview",
  "objectives",
  "audience",
  "deliverables",
  "features",
  "constraints",
  "timeline",
  "responsibilities",
  "acceptance",
  "decisions",
] as const;
export type BriefFieldId = (typeof BRIEF_FIELD_IDS)[number];

export type BriefFieldStatus = "confirmed" | "partial" | "unclear" | "missing";

export interface BriefField {
  id: BriefFieldId;
  label: string;
  value: string;
  status: BriefFieldStatus;
  statusLabel: string;
}

export type DeliverableGroup = "confirmed" | "pending";
export type DeliverableLabel = "Confirmed" | "Pending" | "To be confirmed";

export interface Deliverable {
  id: string;
  title: string;
  description: string;
  group: DeliverableGroup;
  pendingLabel: DeliverableLabel;
}

export type AnalysisSource = "ai" | "mock" | "cache";

export interface AnalysisTokenUsage {
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
}

export interface AnalysisMetadata {
  provider: string;
  model: string;
  promptVersion: string;
  durationMs: number;
  tokenUsage: AnalysisTokenUsage | null;
  cached: boolean;
}

export interface AnalysisResult {
  id: string;
  projectId?: string;
  projectTitle: string;
  request: string;
  createdAt: string;
  engine: "mock" | "ai";
  source?: AnalysisSource;
  metadata?: AnalysisMetadata;
  findings: Finding[];
  questions: ClarificationQuestion[];
  brief: BriefField[];
  deliverables: Deliverable[];
  defaultChecked: string[];
}

export interface AnalysisCounts {
  confirmed: number;
  unclear: number;
  missing: number;
  questions: number;
}

export interface ChecklistProgress {
  total: number;
  checked: number;
  percent: number;
  confirmedCount: number;
  pendingCount: number;
}

export interface AnalysisSummary {
  id: string;
  projectTitle: string;
  createdAt: string;
  counts: AnalysisCounts;
}

/** A title plus per-field overrides saved against one analysis. */
export type SavedBrief = {
  title?: string;
  fields: Partial<Record<BriefFieldId, string>>;
};

export type BriefEditsByAnalysis = Record<string, SavedBrief>;
export type FindingEditsByAnalysis = Record<string, Record<string, string>>;
export type CheckedByAnalysis = Record<string, string[]>;
