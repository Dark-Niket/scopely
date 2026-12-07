# Phase 2 Architecture — Scopely

**Status:** Approved Design (M0)
**Pattern:** Modular Monolith (Next.js 15 App Router + Server Route Handlers + PostgreSQL)

## 1. Architectural Overview

Scopely Phase 2 evolves the Phase 1 client-side Next.js application into a full-stack modular monolith. All AI orchestration, prompt templates, API credentials, quotation verification, and database access run exclusively on the server inside Next.js Route Handlers (`src/app/api/v1/**`) and `src/server/**` modules.

```mermaid
flowchart TB
  USER[User Browser] --> FE[Scopely Frontend · React 19 / Zustand]
  FE -->|HTTPS / JSON + HttpOnly Session Cookie| API[Next.js API Routes · /api/v1/*]
  API --> MW[Validation, Rate Limiting & Session Middleware]
  MW --> AS[Analysis Application Service]
  MW --> PS[Project & Brief Service]
  AS --> AI[AI Orchestration Pipeline]
  AI --> PROV[AIProvider Abstraction]
  PROV --> LLM[Anthropic Claude API]
  AI --> VER[Server-Side Output & Quote Verifier]
  AS --> DB[(PostgreSQL · Drizzle ORM)]
  PS --> DB
```

## 2. Technology Selection & Evaluation

### 2.1 Backend: Next.js 15 App Router Route Handlers (Modular Monolith)
- **Selected:** Next.js 15 Route Handlers (`src/app/api/v1/**`) with `src/server/**` domain modules.
- **Why:** Next.js 15 is already the Phase 1 framework. Using Route Handlers eliminates separate server hosting, CORS complexity, and duplicate TypeScript/Zod schemas while providing strict server-only execution boundaries.
- **Alternatives Considered:** Separate Express/Fastify service (unnecessary operational overhead and CORS surface for a small team), Python FastAPI (introduces a second runtime and duplicates domain types).
- **Cost Implications:** $0 extra infrastructure; deploys as a single Next.js application.
- **Advantages:** Shared Zod schemas (`src/lib/validation.ts`), zero-latency internal calls, single build/CI pipeline.
- **Limitations:** Long-running requests must respect serverless/platform execution timeouts (mitigated via 30s AI timeout + fast structured output).
- **Security Implications:** Server-only modules (`import "server-only"`) guarantee `ANTHROPIC_API_KEY` and `DATABASE_URL` are never bundled into client JS.
- **Future Migration:** `src/server/**` has no Next.js HTTP coupling; it can be extracted into a standalone Node/Fastify service if scaling demands it.

### 2.2 AI Provider: Anthropic Claude (`@anthropic-ai/sdk`) behind `AIProvider`
- **Selected:** Anthropic Claude API (`claude-3-5-haiku-latest` default, configurable via `ANTHROPIC_MODEL`) behind `src/server/ai/provider.ts`.
- **Why:** `ANTHROPIC_API_KEY` is already configured in the workspace environment. Claude supports structured JSON output via tool-use schemas, follows negative constraints reliably (crucial for not inventing quotes or converting assumptions), and offers low-cost/low-latency Haiku tiers.
- **Alternatives Considered:** OpenAI GPT-4o-mini (key not configured), Google Gemini Flash (key not configured), local Ollama (insufficient structured-output reliability for quotation invariants).
- **Cost Implications:** Pay-per-token API usage; mitigated by 4,000-char input cap, Haiku default, request-hash caching, and no automatic re-analysis on user edits.
- **Advantages:** High schema adherence, strong prompt-injection resistance, provider-agnostic interface allows swapping to OpenAI/Gemini later.
- **Limitations:** External network dependency; subject to provider rate limits.
- **Security Implications:** Key stored strictly server-side; request text sent to Anthropic API (documented in `PRIVACY_AND_DATA_RETENTION.md`).
- **Future Migration:** Implement `OpenAIProvider` or `GeminiProvider` satisfying `AIProvider` and switch via `AI_PROVIDER` env var.

### 2.3 Database & ORM: PostgreSQL + Drizzle ORM
- **Selected:** PostgreSQL (compatible with local PostgreSQL, Docker, Supabase PostgreSQL, or Neon free tier) + Drizzle ORM (`drizzle-orm` + `pg` + `drizzle-kit`).
- **Why:** Relational model fits `Project -> Analysis -> Findings / Questions / Deliverables / Brief` with foreign keys, transactions, and indexes. Drizzle is lightweight, TypeScript-native, has zero binary engine overhead on Windows, and generates clean SQL migrations.
- **Alternatives Considered:** Prisma (heavier binary engine, slower cold starts), SQLite (poor multi-instance/cloud deployment story), MongoDB (weak relational integrity for linked findings/questions).
- **Cost Implications:** $0 in local dev or free-tier Supabase/Neon PostgreSQL.
- **Advantages:** Full SQL control, strict foreign keys, lightweight bundle, deterministic migrations.
- **Limitations:** Requires `DATABASE_URL` to be provisioned (when `DATABASE_URL` is unset, DB-backed routes return explicit `503 Service Unavailable` or run against mock/in-memory test adapters in unit tests).

### 2.4 Session & Ownership: Anonymous HTTP-only Workspace Session Cookie
- **Selected:** Server-generated random UUID/token stored in an `HttpOnly`, `SameSite=Lax` cookie (`scopely_session`).
- **Why:** Phase 2 MVP does not require full user registration/passwords, but anonymous projects in a shared database must still be isolated per browser session so users cannot read or mutate other users' projects.
- **Future Migration:** Add a `users` table and link `workspace_session_id` or `user_id` when authentication is introduced in Phase 3.

## 3. Layer Boundaries

```text
src/app/api/v1/**     HTTP transport, cookie extraction, Zod request parsing, status codes
src/server/services/  Business orchestration (analysisService, projectService)
src/server/ai/        AIProvider interface, Anthropic adapter, prompts, pipeline, verifier
src/server/db/        Drizzle schema, connection pool, repositories, migrations
src/server/security/  Rate limiter, session cookie helper, safe logger, request hashing
src/types/            Shared domain contracts (client + server)
src/lib/              Shared pure validation & selectors
```
