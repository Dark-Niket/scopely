# Data Models

All models are TypeScript-first. Phase 2 API payloads reuse these shapes.

## 1. Finding

```ts
type FindingStatus = "confirmed" | "unclear" | "missing";

type FindingCategory =
  | "deliverable"
  | "feature"
  | "audience"
  | "business"
  | "constraint"
  | "content"
  | "timeline"
  | "logistics"
  | "acceptance";

interface Finding {
  id: string;
  status: FindingStatus;
  statement: string;
  detail?: string;
  quote: string | null;
  category: FindingCategory;
}
```

Rules:
- `status === "missing"` ⇒ `quote === null`.
- `status !== "missing"` ⇒ `quote` must be a verbatim substring of `AnalysisResult.request`.
- `statement` is editable by the user; `quote` is immutable.
- IDs are stable within an analysis so edits can be keyed.

## 2. Clarification question

```ts
type QuestionPriority = "high" | "medium" | "low";

interface ClarificationQuestion {
  id: string;
  priority: QuestionPriority;
  question: string;
  reason: string;
  relatedFindingId: string | null;
  label: string; // "Missing: Budget range" | "Unclear: As soon as possible"
}
```

## 3. Brief field

```ts
type BriefFieldId =
  | "overview"
  | "objectives"
  | "audience"
  | "deliverables"
  | "features"
  | "constraints"
  | "timeline"
  | "responsibilities"
  | "acceptance"
  | "decisions";

type BriefFieldStatus = "confirmed" | "partial" | "unclear" | "missing";

interface BriefField {
  id: BriefFieldId;
  label: string;
  value: string;
  status: BriefFieldStatus;
  statusLabel: string;
}
```

`value` defaults are generated. Unknown content must contain the phrase **"To be confirmed."** rather than invented facts.

## 4. Deliverable

```ts
type DeliverableGroup = "confirmed" | "pending";

interface Deliverable {
  id: string;
  title: string;
  description: string;
  group: DeliverableGroup;
  pendingLabel: "Confirmed" | "Pending" | "To be confirmed";
}
```

`group === "confirmed"` describes work the client explicitly requested. `group === "pending"` describes scope that cannot be built until clarified.

## 5. Analysis result

```ts
interface AnalysisResult {
  id: string;
  projectTitle: string;
  request: string;
  createdAt: string;      // ISO 8601
  engine: "mock" | "ai";
  findings: Finding[];
  questions: ClarificationQuestion[];
  brief: BriefField[];
  deliverables: Deliverable[];
  defaultChecked: string[]; // deliverable ids checked on first open
}
```

## 6. Derived view models

```ts
interface AnalysisCounts {
  confirmed: number;
  unclear: number;
  missing: number;
  questions: number;
}

interface ChecklistProgress {
  total: number;
  checked: number;
  percent: number;
  confirmedCount: number;
  pendingCount: number;
}

interface AnalysisSummary {
  id: string;
  projectTitle: string;
  createdAt: string;
  counts: AnalysisCounts;
}
```

## 7. Persisted workspace state

```ts
interface WorkspaceState {
  version: 1;
  analyses: AnalysisResult[];                  // max 8, newest first
  currentId: string | null;
  pendingRequest: string;
  findingEdits: Record<string, Record<string, string>>;
  briefEdits: Record<string, Partial<Record<BriefFieldId, string>>>;
  checked: Record<string, string[]>;
}
```

Storage key: `scopely-workspace-v1`.

## 8. Analysis input schema

```ts
const analysisRequestSchema = z.object({
  request: z
    .string()
    .trim()
    .min(20, "Add at least 20 characters so Scopely has enough context.")
    .max(4000, "Requests are limited to 4,000 characters."),
});
```

## 9. Example data (coffee shop)

Request:

> "Build a modern website for my coffee shop. It should look premium, work on mobile, and be ready as soon as possible. I want customers to be able to see our menu and contact us."

Expected classification:
- 5 confirmed: website, coffee shop business, menu display, contact, mobile.
- 3 unclear: "modern", "premium", "as soon as possible".
- 6 missing: pages, menu content/supplier, contact method, budget, hosting/domain, acceptance criteria.
- 6 questions: 2 high, 3 medium, 1 low.
- 8 deliverables: 4 confirmed, 4 pending; 2 checked by default.

## 10. Invariants enforced by tests

1. Exactly one status per finding.
2. Non-missing quotes are substrings; missing quotes are null.
3. No duplicate finding IDs or question IDs within an analysis.
4. Question `relatedFindingId` points to an existing finding when non-null.
5. Brief contains exactly the ten defined fields in the defined order.
6. Deliverables are split into the two groups; `defaultChecked` refers to existing deliverables.
7. Determinism: same normalised input + same sample id ⇒ same findings (excluding `createdAt` and generated id).


## 11. Phase 2 Extensions

```ts
export interface FindingEvidence {
  quote: string | null;
  verified: boolean;
}

export type AnalysisSource = "ai" | "mock" | "cache";

export interface AnalysisMetadata {
  provider: string;
  model: string;
  promptVersion: string;
  durationMs: number;
  tokenUsage: {
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
  } | null;
  cached: boolean;
}

export type QuestionReviewStatus = "open" | "sent" | "resolved" | "dismissed";
```

`AnalysisResult` gains optional `projectId?: string`, `source?: AnalysisSource`, and `metadata?: AnalysisMetadata` so all Phase 1 fixtures remain valid.
`Finding` gains optional `evidence?: FindingEvidence`.
`ClarificationQuestion` gains optional `reviewStatus?: QuestionReviewStatus`.
