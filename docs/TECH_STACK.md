# Technology Stack — Scopely

**Decision record:** ADR-001, ADR-002, ADR-003, ADR-004
**Status:** Selected for Phase 1

## Evaluation inputs

- Seven supplied screens are static HTML with Tailwind CDN, Inter, JetBrains Mono, and Material Symbols.
- Phase 1 must run entirely in the browser with no backend.
- Future Phase 2 needs a typed service boundary for AI/API integration.
- Solo/small-team maintainability matters more than micro-optimisation.
- The environment had no Node.js installed; Node 22 LTS was installed locally before scaffolding.
- Git and authenticated GitHub CLI were available.

## Selected stack

| Concern | Selection | Version baseline |
| --- | --- | --- |
| Framework | Next.js (App Router) | 15.x |
| Language | TypeScript (strict) | 5.7 |
| UI library | React | 19 |
| Styling | Tailwind CSS | 3.4 |
| Components | Local component library (no UI kit) | — |
| Icons | Lucide React | 0.469 |
| State | Zustand with `persist` | 5.x |
| Validation | Zod | 3.x |
| Testing | Vitest + React Testing Library + Playwright | 2.x / 16.x / 1.x |
| Build | Next.js production build | — |
| Deployment | Vercel-compatible static/Node deployment (not performed) | — |
| Fonts | `next/font` self-hosted Inter + JetBrains Mono | — |

## Decision detail

### Next.js App Router

**Why:** File-based routing maps cleanly to the seven designed screens. It supports client-side interactivity in Phase 1 while leaving server routes available for Phase 2. It provides image/font optimisation, metadata, and a strong production build story.

**Alternatives considered:** Vite + React Router (simpler SPA, but no server integration path), Remix (good data-loading model, smaller ecosystem fit here), plain static HTML (would not support shared state and reusable components at the quality bar).

**Advantages:** Mature, documented, one framework for UI and future API routes, strong typing with TypeScript.

**Limitations:** Heavier than a pure SPA, App Router adds concepts, client/server boundary must be respected.

**Phase 2:** API route handlers or a separate backend can replace the analysis service implementation without touching screens.

### Tailwind CSS 3.4

**Why:** The supplied designs are Tailwind exports with an explicit token config. Using the same utility model and the exact palette preserves fidelity and avoids translating hundreds of values into bespoke CSS.

**Alternatives considered:** CSS Modules (more verbose for this handoff), vanilla-extract (extra build layer), Tailwind v4 (newer config model; the supplied token file is v3-shaped).

**Advantages:** Direct reuse of design tokens, small CSS output, consistent spacing, responsive variants.

**Limitations:** Long class lists; requires component extraction to stay maintainable.

**Phase 2:** Unchanged.

### Zustand + persist

**Why:** The app needs a small amount of cross-screen state (current analysis, history, brief edits, checklist) that survives navigation and reload. Zustand is minimal, typed, and testable outside React.

**Alternatives considered:** React Context (re-render coupling, more boilerplate), Redux Toolkit (too much for this scope), TanStack Query (wrong tool without a server), localStorage-only hooks (harder to test and share).

**Advantages:** Tiny API, no provider tree, persist middleware, easy unit tests.

**Limitations:** No built-in schema migrations; persisted shape must be versioned manually.

**Phase 2:** Store retains server results; server fetching can be added with TanStack Query alongside or replace the store's analysis slice.

### Zod

**Why:** Request validation and future API payload validation need a single schema source. Zod gives typed parsing and clear error messages.

**Alternatives considered:** Yup (less TypeScript-inference friendly), Valibot (smaller but less familiar), manual validation (duplication).

**Phase 2:** Reuse the same schemas to validate AI responses, including the rule that missing findings cannot carry quotes.

### Vitest + React Testing Library + Playwright

**Why:** Fast unit tests for the analysis engine and store, DOM-level component tests, and a real browser path for the workflow. Vitest shares Vite's transform pipeline and is fast.

**Alternatives considered:** Jest (slower, more config for ESM/TS), Cypress (strong but heavier), Testing Library alone (cannot cover real navigation).

**Limitations:** Playwright browsers add install weight; unit tests do not cover visual fidelity.

### Lucide React

**Why:** One consistent line-icon set at a fixed stroke, tree-shakeable SVGs, no runtime font dependency. It closely matches the Material Symbols used in the designs (plus-circle, history, checklist, quote, etc.).

**Alternatives considered:** Material Symbols (exact glyphs, but requires a webfont and offers worse control over stroke/size), Heroicons (smaller set, fewer matches), custom SVGs (maintenance cost).

**Trade-off:** A few glyph silhouettes differ from the Stitch export. The design's meaning, size, and placement are preserved. The brand mark is a hand-built SVG copied from the supplied export.

## Explicitly not installed

React Hook Form (simple controlled forms do not justify it), shadcn/ui (would introduce an unrelated visual layer over supplied designs), Framer Motion (motion requirements are small and CSS-based), any database, auth, or AI SDK.

## Environment notes

- macOS/Linux development through OpenCode.
- Node 22 LTS installed under `~/.local/opt/node` and exposed via `~/.local/bin`.
- Package manager: npm.
- No paid services are required to run the prototype.


## Phase 2 Additions

| Concern | Selection | Version / Notes |
| --- | --- | --- |
| Backend API | Next.js 15 Route Handlers | `/api/v1/*` modular monolith |
| AI SDK | `@anthropic-ai/sdk` | Behind `AIProvider` abstraction; default `claude-3-5-haiku-latest` |
| Database | PostgreSQL | Compatible with local Postgres, Supabase, Neon |
| ORM & Migrations | Drizzle ORM + `pg` + `drizzle-kit` | Explicit SQL migrations in `drizzle/` |
| Server Isolation | `server-only` | Prevents accidental client bundling of secrets |
