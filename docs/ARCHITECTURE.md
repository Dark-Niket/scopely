# Architecture — Scopely Phase 1

## 1. Overall architecture

Scopely Phase 1 is a Next.js App Router application. Every product screen is a client-rendered route backed by a typed local analysis service and a persisted Zustand store. There are no network calls for product data.

```mermaid
flowchart TB
  subgraph UI["Presentation (React)"]
    L[Landing]
    D[Dashboard]
    LD[Loading]
    R[Results]
    B[Brief Editor]
    C[Checklist]
    Q[Questions]
    RA[Recent Activity]
    S[Shared components: shell, badges, dialogs, toasts]
  end

  subgraph App["Application"]
    ST[Workspace store · Zustand + persist]
    V[Request validation · Zod]
    H[Hooks · keyboard, clipboard, hydration]
  end

  subgraph Domain["Domain services"]
    AS[AnalysisService interface]
    MOCK[MockAnalysisService]
    NORM[Request normaliser]
    QUOTE[Quote verifier]
  end

  subgraph Data["Local data"]
    LS[(localStorage)]
    SAMPLES[Sample requests + fixture analyses]
  end

  UI --> ST
  UI --> V
  D --> AS
  LD --> AS
  AS --> MOCK
  MOCK --> SAMPLES
  MOCK --> NORM
  MOCK --> QUOTE
  ST <--> LS
```

## 2. Application layers

| Layer | Responsibility | Location |
| --- | --- | --- |
| Routes | Compose screens, metadata, route-level guards | `src/app/**` |
| Features | Screen-level composition and interaction | `src/features/**` |
| Components | Reusable visual primitives with no domain rules | `src/components/**` |
| Store | Cross-screen state and persistence | `src/store/**` |
| Services | Analysis contract, mock implementation, quote verification | `src/services/analysis/**` |
| Domain types | Shared data contracts | `src/types/**` |
| Mock fixtures | Realistic sample requests and outputs | `src/mocks/**` |

Dependency direction is one-way: routes → features → components/store → services → types. Services never import React.

## 3. Component hierarchy

```mermaid
flowchart TD
  Root[RootLayout] --> Fonts[Inter + JetBrains Mono]
  Root --> Toaster[Toaster]
  Root --> Page[Route page]
  Page --> Landing[LandingPage]
  Page --> Workspace[WorkspaceLayout]
  Workspace --> Sidebar[WorkspaceSidebar]
  Workspace --> MobileHeader
  Workspace --> Shell[WorkspaceShell]
  Shell --> PageHeader
  Shell --> Content[Feature content]
  Content --> Cards[FindingCard / QuestionCard / BriefField]
  Content --> Dialog[EditFindingDialog]
  Content --> Empty[EmptyState]
```

## 4. Data flow

1. Dashboard validates input with Zod and stores `pendingRequest`.
2. Router navigates to `/analysis/loading`.
3. Loading screen runs `analysisService.analyse(request)` behind staged UI timers.
4. The mock service normalises the request, extracts findings, verifies quotes, and composes questions, brief fields, and deliverables.
5. Result is added to the store, persisted to `localStorage`, and becomes the current analysis.
6. Results, brief, checklist, and questions read the current analysis and workspace overlays (finding edits, brief edits, checked deliverables).
7. Reload rehydrates the store from `localStorage`; pages render an empty state if no analysis exists.

## 5. State management

Single Zustand store, versioned persistence key `scopely-workspace-v1`.

| Slice | Shape | Persisted |
| --- | --- | --- |
| Analyses | `AnalysisResult[]` (max 8, newest first) | Yes |
| Current | `currentId: string \| null` | Yes |
| Pending | `pendingRequest: string` | Yes |
| Finding edits | `Record<analysisId, Record<findingId, string>>` | Yes |
| Brief edits | `Record<analysisId, Partial<Record<BriefFieldId, string>>>` | Yes |
| Checklist | `Record<analysisId, string[]>` | Yes |

Derived data (summary counts, progress) is computed with pure selectors, not stored.

Hydration: the store uses `skipHydration` and a `StoreHydrator` client component calls `rehydrate()` once. Screens that depend on persisted state render a stable loading placeholder until `hydrated` is true, avoiding SSR/client markup mismatches.

## 6. Service boundaries

```ts
interface AnalysisService {
  analyse(input: string): Promise<AnalysisResult>;
}
```

- `analyse` is async even in Phase 1 so a network implementation can replace it without changing callers.
- The mock implementation is deterministic: same input produces the same analysis.
- `QuoteVerifier` asserts every non-missing finding quote is present in the original request.
- Phase 2 swaps the implementation through `getAnalysisService()`, not through page code.

## 7. Mock data architecture

- Three rich sample requests (coffee shop website, fitness mobile app, e-commerce launch) with hand-authored fixture analyses that preserve the design copy.
- A generic deterministic analyser for arbitrary input: project-type detection, confirmed keyword rules, ambiguity lexicon, missing-field templates, and generated questions.
- Sample matching is normalised (case, whitespace, punctuation) and only used when the input closely matches the sample. Generic analysis never claims a specific business that is not in the text.

## 8. Error handling

| Failure | Handling |
| --- | --- |
| Empty / short request | Inline Zod error, focus retained, no navigation |
| Unknown analysis id | Results/brief/checklist/questions render an empty state with a CTA |
| Service throws | Loading screen shows an error panel with Retry and Back actions |
| Clipboard denied | Toast reports that copying failed; no silent success claim |
| localStorage unavailable / corrupt | Store catches persistence errors; hydration failure resets to a safe empty state |
| Direct visit to loading with no request | Notice plus link back to dashboard |

## 9. Accessibility architecture

- Semantic landmarks (`header`, `nav`, `main`, `footer`, `aside`).
- Focus-visible rings across all interactive elements.
- Dialog: `role="dialog"`, `aria-modal`, labelled title, Escape to close, focus moved to input, focus restored on close.
- Mobile navigation button exposes `aria-expanded` and `aria-controls`.
- Filters use a tablist with `aria-selected`; sections are labelled by headings.
- Progress bars use `role="progressbar"` with current values.
- Toasts use `role="status"` and `aria-live="polite"`.
- Status is always communicated by text, never colour alone.

## 10. Scalability and Phase 2 integration points

- `AnalysisService` is the only seam required for real AI.
- Result schema already separates confirmed/unclear/missing and quote provenance.
- `API_CONTRACTS.md` defines `POST /api/analyses` request/response shapes that match the domain types.
- Server persistence can replace `localStorage` without changing feature components.
- Auth can wrap the workspace layout; routes are already segmented under `/dashboard`, `/analysis`, `/brief`, etc.

## 11. Constraints

- No backend, no auth, no external AI, no analytics.
- Browser storage means data is device-local and user-clearable.
- The prototype does not claim persistence across devices.
