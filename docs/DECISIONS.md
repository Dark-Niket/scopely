# Architecture Decision Records

## ADR-001 — Use Next.js App Router with TypeScript

- **Date:** 2026-12-05
- **Status:** Accepted
- **Context:** Seven designed screens need routing, shared layout, and a future backend path. The team is small and must move quickly without sacrificing maintainability.
- **Decision:** Next.js 15 App Router, React 19, TypeScript strict.
- **Alternatives:** Vite SPA, Remix, static HTML.
- **Consequences:** File-based routes and future API routes; extra framework concepts and a client/server boundary to manage. No backend is used in Phase 1.

## ADR-002 — Reuse the supplied Tailwind design tokens verbatim

- **Date:** 2026-12-05
- **Status:** Accepted
- **Context:** The Stitch export defines a complete token set. Rebuilding it in CSS variables or another styling system risks visual drift.
- **Decision:** Tailwind CSS 3.4 with the exact palette, type scale, radii, spacing, and motion tokens; global CSS only for base behaviour.
- **Alternatives:** CSS Modules, vanilla-extract, Tailwind v4.
- **Consequences:** High visual fidelity and fast implementation. Long class strings are mitigated by extracting components. Tailwind v3 is pinned because the export is v3-shaped.

## ADR-003 — Zustand with localStorage persistence for workspace state

- **Date:** 2026-12-05
- **Status:** Accepted
- **Context:** Analysis, edits, and checklist state must survive navigation and reload without a server. State is shared across six routes.
- **Decision:** One versioned Zustand store using `persist`, with `skipHydration` and an explicit hydrator.
- **Alternatives:** React Context, Redux Toolkit, TanStack Query, ad-hoc localStorage hooks.
- **Consequences:** Minimal boilerplate and testable actions. Persisted shape needs manual versioning; corrupted storage must be handled defensively. History is capped at eight analyses.

## ADR-004 — Deterministic mock analysis instead of calling an AI service

- **Date:** 2026-12-05
- **Status:** Accepted
- **Context:** Phase 1 explicitly forbids external AI/backends but must demonstrate real classification behaviour and variation.
- **Decision:** A rule-based analyser with rich hand-authored fixtures for three sample requests and a deterministic generic analyser for arbitrary text, all behind `AnalysisService`.
- **Alternatives:** Static single result, canned responses only, local LLM (heavy, non-deterministic, outside scope).
- **Consequences:** The demo is fast, offline, testable, and quote-accurate. It is not semantic AI; the UI and documentation label it as a simulation. Phase 2 swaps the implementation.

## ADR-005 — Enforce quote integrity as a domain invariant

- **Date:** 2026-12-05
- **Status:** Accepted
- **Context:** The core product promise is never turning assumptions into confirmed facts. Generated quotes can be wrong.
- **Decision:** Every confirmed/unclear finding must have a non-empty quote that is a verbatim substring of the request; missing findings must have `null`. A shared verifier runs in the service and in tests.
- **Alternatives:** Trust the generator, show warnings only, store approximate snippets.
- **Consequences:** Higher trust and a clean Phase 2 safety model. The analyser must locate real spans; fallback behaviour must drop invalid findings rather than invent quotes.

## ADR-006 — Lucide instead of Material Symbols

- **Date:** 2026-12-05
- **Status:** Accepted
- **Context:** The designs use Material Symbols via a webfont. Phase 1 should not depend on third-party runtime font fetches, and icons need consistent stroke and sizing.
- **Decision:** Use Lucide React at 16–18px with a consistent stroke; keep the supplied brand mark as an inline SVG.
- **Alternatives:** Material Symbols webfont, Heroicons, hand-drawn icon set.
- **Consequences:** Offline-capable, consistent icons; a few silhouettes differ slightly from the export. Semantics and placement are preserved.

## ADR-007 — Add a Recent Activity screen even though it was not designed

- **Date:** 2026-12-05
- **Status:** Accepted
- **Context:** The supplied sidebar links to Recent Activity on five screens, but no screen was provided. Leaving a dead link breaks the navigable-prototype requirement.
- **Decision:** Implement `/recent` using the existing sidebar, card, empty-state, and status patterns. List locally stored analyses and allow reopening.
- **Alternatives:** Link Recent Activity to results, disable it with "Soon", omit the link.
- **Consequences:** Navigation is complete and the local persistence story becomes visible. The screen is clearly derived from the system, not a new visual identity.

## ADR-008 — Use unslop as a polish audit, not a redesign

- **Date:** 2026-12-05
- **Status:** Accepted
- **Context:** The supplied design system is already intentional (single accent, semantic colour, 4px rhythm, no gradients/emoji). The unslop skill was requested for quality.
- **Decision:** Apply unslop in light-polish mode: keep palette, typography, layout, and components; enforce one icon set, consistent 4px spacing, quiet motion, no decorative effects, and precise copy.
- **Alternatives:** Full unslop direction change (would violate design fidelity), ignore unslop.
- **Consequences:** The prototype stays faithful to the handed-off designs while removing any incidental slop introduced during implementation.


## ADR-009 — Next.js Route Handlers as a Modular Monolith Backend

- **Date:** 2026-12-07
- **Status:** Accepted
- **Context:** Phase 2 requires server-side APIs, secret protection, and persistence without introducing unnecessary microservice operational complexity.
- **Decision:** Implement `/api/v1/*` using Next.js 15 App Router Route Handlers backed by `src/server/**` domain modules.
- **Alternatives:** Standalone Express/Fastify server, Python FastAPI service.
- **Consequences:** Single deployment unit, shared Zod schemas and TypeScript contracts, strict `server-only` isolation for secrets.

## ADR-010 — Anthropic Claude behind an `AIProvider` Abstraction

- **Date:** 2026-12-07
- **Status:** Accepted
- **Context:** Phase 2 requires real structured LLM analysis with strict adherence to quotation and negative-assumption rules. `ANTHROPIC_API_KEY` is configured in the environment.
- **Decision:** Use `@anthropic-ai/sdk` (`claude-3-5-haiku-latest` default) behind a provider-agnostic `AIProvider` interface (`src/server/ai/provider.ts`).
- **Alternatives:** Direct OpenAI SDK coupling, Gemini SDK coupling, local Ollama.
- **Consequences:** Fast structured tool-use output with low token cost and easy future swapping to OpenAI or Gemini.

## ADR-011 — PostgreSQL with Drizzle ORM for Persistent Storage

- **Date:** 2026-12-07
- **Status:** Accepted
- **Context:** Projects, analyses, findings, questions, deliverables, and briefs require relational integrity, transactions, and migrations.
- **Decision:** PostgreSQL accessed via Drizzle ORM (`drizzle-orm` + `pg` + `drizzle-kit`).
- **Alternatives:** Prisma (binary engine overhead), SQLite (poor cloud/multi-instance story), MongoDB (weak relational integrity).
- **Consequences:** Type-safe SQL queries, explicit SQL migrations in `drizzle/`, compatible with local Postgres, Supabase, or Neon.

## ADR-012 — Anonymous HttpOnly Session Cookie for MVP Ownership

- **Date:** 2026-12-07
- **Status:** Accepted
- **Context:** Phase 2 MVP does not require user accounts, yet shared database records must be isolated per visitor.
- **Decision:** Issue a `scopely_session` `HttpOnly`, `SameSite=Lax` cookie and scope all project/analysis queries by `session_id`.
- **Alternatives:** Global unauthenticated access (insecure cross-user leakage), full OAuth/password auth (out of scope for MVP).
- **Consequences:** Simple zero-friction UX with server-side isolation; clearing cookies forfeits server session access until Phase 3 adds user accounts.
