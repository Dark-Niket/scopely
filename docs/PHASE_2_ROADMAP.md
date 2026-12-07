# Phase 2 Roadmap — Scopely

| Phase / Milestone | Focus | Target Outcome |
| --- | --- | --- |
| **M0 — Audit & Design** | Phase 1 inspection, tech selection, architecture, schemas, contracts | Complete Phase 2 design & documentation baseline |
| **M1 — Backend Foundation** | Dependencies, env config, Drizzle + PostgreSQL schema, migrations, logging, rate limiting, `/api/v1/health` | Runnable backend foundation with validated ingress/egress |
| **M2 — AI Engine** | `AIProvider`, Anthropic adapter, versioned prompts, 8-step pipeline, quote verifier | Real structured AI analysis with 0 fabricated quotes |
| **M3 — Persistence** | Project, analysis, finding, brief, deliverable, question repositories & `/api/v1/projects/*` routes | Full CRUD persistence scoped by session |
| **M4 — Frontend Integration** | `ApiAnalysisService`, honest loading/error states, API-synced edits/checklists, mock mode toggle | End-to-end UI connected to real AI & DB |
| **M5 — Security & QA** | Unit, integration, e2e, AI evaluation dataset, security & privacy review | All automated gates passing; AI eval documented |
| **M6 — Deployment Readiness** | Production build, migration verification, CI workflow, final docs & GitHub push | Release-ready Phase 2 on branch |
