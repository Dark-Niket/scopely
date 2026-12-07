# Performance Report — Scopely Phase 3

**Measurement Date:** 2026-12-07
**Test Environment:** Local Windows workstation, Node.js 22, production build (`npx next start -p 3099`), live PostgreSQL (`DATABASE_URL`), live AI providers (`gemini-2.5-flash` primary, `openai/gpt-oss-120b` via Groq on failover).

---

## 1. Build & Bundle Footprint (`npm run build`)

- **Shared First Load JS:** `103 kB`
- **Page First Load JS:**
  - `/` (Landing): `106 kB`
  - `/dashboard`: `136 kB`
  - `/analysis/loading`: `120 kB`
  - `/analysis/results`: `125 kB`
  - `/brief`, `/deliverables`, `/questions`: `124 kB`
  - `/recent`: `123 kB`

---

## 2. Measured API & AI Latencies

| Endpoint / Operation | Samples | Measured Latency | Notes |
| --- | --- | --- | --- |
| `GET /api/v1/health?probe=db` | 1 | `444 ms` | Includes live PostgreSQL `SELECT 1` round-trip |
| `POST /api/v1/analyses` (`gemini-2.5-flash`) | 11 | `3,101 ms` – `5,853 ms` (median `4,742 ms`) | Full pipeline + DB transaction |
| `POST /api/v1/analyses` (failover to `groq`) | 1 | `85,539 ms` | `eval-08-ambiguous-tech` failed over across candidates before succeeding on Groq |

---

## 3. Observations & Limitations

1. **Failover Latency Tail (P2 Risk):** While primary Gemini responses complete in ~3.1–5.9s, sequential failover across multiple models/timeouts reached **85.5s**, which will exceed default serverless HTTP timeouts (10–60s) on platforms like Vercel Hobby/Pro.
2. **Loading UX Alignment (Fixed):** `LoadingScreen` previously reached 100% in 3.4s regardless of API latency. It now caps simulated progress at 92% until the API promise resolves.
3. **Untested Areas:** No multi-user concurrent load testing was performed (per Phase 3 safety rules against unapproved load tests).
