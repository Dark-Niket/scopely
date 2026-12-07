# Migration Plan — Phase 1 to Phase 2

## 1. Guiding Principles

- Preserve all Phase 1 UI screens, Tailwind tokens, and `AnalysisService` interface.
- Keep `MockAnalysisService` intact for offline development and automated unit/UI tests.
- Never silently replace a failed production AI request with mock data.

## 2. Step-by-Step Migration

1. **Extend Domain Contracts (`src/types/analysis.ts`):**
   - Add optional `projectId`, `source: "ai" | "mock" | "cache"`, `metadata`, `Finding.evidence`, and `ClarificationQuestion.reviewStatus` so Phase 1 fixtures and tests remain 100% valid.
2. **Add Server Infrastructure (`src/server/` & `src/app/api/v1/`):**
   - Install `@anthropic-ai/sdk`, `drizzle-orm`, `pg`, `drizzle-kit`, `server-only`, `@types/pg`.
   - Implement DB schema, migrations, session cookie helper, rate limiter, and logger.
3. **Implement AI Pipeline (`src/server/ai/`):**
   - Build `AIProvider`, `AnthropicProvider`, `scope-analysis-v1` prompt, structured output Zod validation, and verbatim quote verifier.
4. **Implement `ApiAnalysisService` (`src/services/analysis/api-client.ts`):**
   - Implements `AnalysisService` by calling `POST /api/v1/analyses` with `AbortSignal` support.
   - `getAnalysisService()` selects `MockAnalysisService` when `NEXT_PUBLIC_ANALYSIS_MODE === "mock"`, and `ApiAnalysisService` otherwise.
5. **Sync Store & Screens:**
   - Update `LoadingScreen` to support real async progress, `AbortController`, and honest error messages.
   - Update `ResultsScreen`, `BriefEditorScreen`, `ChecklistScreen`, `QuestionsScreen`, and `RecentScreen` to persist edits to `/api/v1/projects/*` when `analysis.projectId` is present, while maintaining Zustand `localStorage` state for immediate responsiveness and offline mock mode.
6. **Verify & Cut Over:**
   - Run unit, integration, e2e, and AI evaluation suites, verify `next build`, and update docs.
