# Backend Design — Scopely Phase 2

## 1. Module Structure (`src/server/`)

```text
src/server/
├── config/env.ts              # Typed server env loader (never imported on client)
├── security/
│   ├── session.ts             # HttpOnly scopely_session cookie read/create/sign
│   ├── rate-limit.ts          # Sliding-window in-memory rate limiter (per session/IP)
│   └── logger.ts              # Structured JSON logger (redacts request bodies & secrets)
├── db/
│   ├── index.ts               # Lazy pg Pool + Drizzle instance
│   ├── schema.ts              # Drizzle PostgreSQL tables & relations
│   └── repositories/
│       ├── project-repo.ts    # Project, brief, finding, question, deliverable CRUD
│       └── analysis-repo.ts   # Analysis & cache lookup persistence
├── ai/
│   ├── provider.ts            # AIProvider interface & factory
│   ├── anthropic-provider.ts  # @anthropic-ai/sdk adapter with timeout & retries
│   ├── prompts/
│   │   └── scope-analysis-v1.ts # Versioned system/user prompts & tool schema
│   ├── pipeline.ts            # 8-step structured analysis pipeline
│   └── output-validator.ts    # Zod schema + verbatim quote verifier + consistency checks
└── services/
    ├── analysis-orchestrator.ts # Coordinates validation, cache, AI pipeline, DB save
    └── project-service.ts       # Project retrieval, brief/finding/deliverable/question updates
```

## 2. Request Lifecycle

1. **Ingress (`src/app/api/v1/.../route.ts`):**
   - Extract or issue `scopely_session` cookie.
   - Check rate limit (e.g., 10 analyses/min per session/IP; 60 reads/min).
   - Parse JSON body with size guard and validate via Zod schema.
2. **Service Layer (`src/server/services/`):**
   - Enforce ownership (`project.sessionId === sessionId`).
   - Execute business logic (cache check by SHA-256 of normalised request + prompt version, or invoke AI pipeline).
   - Persist in a database transaction (`project` + `analysis` + `findings` + `questions` + `deliverables` + `project_brief`).
3. **Egress:**
   - Return typed JSON envelope `{ data: ... }` or `{ error: { code, message, details? } }`.
   - Never leak stack traces, SQL errors, prompts, or API keys.

## 3. Caching & Cost Control

- Normalised request text + `promptVersion` is hashed (SHA-256) as `requestHash`.
- If a recent validated analysis exists for the same `sessionId` and `requestHash` (unless `forceRefresh: true`), return it with `source: "cache"` and `metadata.cached = true` without calling the LLM.
- Editing findings, brief fields, deliverables, or questions mutates only the persisted records — it never triggers a re-analysis.
