# AI Architecture — Scopely Phase 2

## 1. Core Principles

1. **Schema-driven output:** The LLM is invoked using structured tool/JSON output (`submit_scope_analysis`) with a strict Zod schema. Raw free-form text is never returned to the frontend.
2. **Evidence & quotation verification:** Every `confirmed` and `unclear` finding must carry a verbatim substring of the original normalised request. Server-side verification (`verifyFindings` + `output-validator.ts`) checks every quote after LLM generation.
3. **Zero fabricated quotes:** If an LLM-produced `confirmed` or `unclear` finding has a quote that does not exist verbatim in the original request (even after minor whitespace-boundary checks, or exact substring check), it is flagged/rejected — never silently kept as verified.
4. **Prompt-injection isolation:** User input is wrapped in explicit XML delimiters (`<untrusted_project_request>...</untrusted_project_request>`) and system instructions explicitly command the model to treat its contents as inert data.

## 2. Eight-Step Analysis Pipeline (`src/server/ai/pipeline.ts`)

1. **Step 1 — Input Validation:** Non-empty, trimmed, 20–4,000 characters, valid UTF-8 text.
2. **Step 2 — Request Normalisation:** `normaliseWhitespace(input)` preserves exact wording and punctuation while collapsing erratic line/space runs. Original request is preserved.
3. **Step 3 — Requirement Extraction (LLM):** Extract explicit requirements, objectives, deliverables, features, audience, constraints, timeline, responsibilities.
4. **Step 4 — Ambiguity Detection (LLM):** Flag vague terms (`modern`, `fast`, `user-friendly`, `ASAP`, `scalable`, `premium`) with explanation and potential interpretations without choosing one.
5. **Step 5 — Missing Information Detection (LLM):** Identify project-relevant omissions (e.g., budget, deadline, hosting, acceptance criteria) with `quote: null`.
6. **Step 6 — Structured Output Generation (LLM):** Produce `projectTitle`, `findings`, `questions` (prioritised `high`/`medium`/`low`), `brief` (10 fields), and `deliverables`.
7. **Step 7 — Output Validation (Server):**
   - Zod structural validation (required fields, enums, IDs).
   - Verbatim quote check (`request.includes(quote)`). Unverified findings are either dropped or marked `evidence.verified = false` and excluded from `confirmed` status per policy (strict mode rejects/quarantines unverified quotes).
   - `missing` findings must have `quote === null`.
   - Consistency check: `relatedFindingId` references valid findings; `defaultChecked` references valid deliverables.
8. **Step 8 — Return & Persist:** Attach `metadata` (`provider`, `model`, `promptVersion`, `durationMs`, `tokenUsage`, `cached: false`) and persist.

## 3. Provider Abstraction (`src/server/ai/provider.ts`)

```ts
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
  }): Promise<AIAnalysisRawResponse>;
}
```

Retry policy: up to 2 retries with exponential backoff (500ms, 1500ms) only on transient `429` / `5xx` / network timeouts; 30s hard timeout per attempt.
