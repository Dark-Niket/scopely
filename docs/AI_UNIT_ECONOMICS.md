# AI Unit Economics — Scopely

**Status:** Analytical model (pre-billing, no live production traffic data yet)  
**Date:** 2026-12-08

---

## 1. Token & Latency Profile Per Analysis

Based on Scopely's prompt (`src/server/ai/prompts/scope-analysis-v1.ts`) and structured JSON output (`findings`, `clarificationQuestions`, `deliverables`, `brief`):

| Component | Estimated Tokens (Typical) | Estimated Tokens (Max Request: 4,000 chars) |
| --- | --- | --- |
| System prompt + JSON schema instructions | ~800 input tokens | ~800 input tokens |
| User project request | ~250–500 input tokens | ~1,000 input tokens |
| **Total Input** | **~1,200 input tokens** | **~1,800 input tokens** |
| **Total Output** (findings, quotes, brief, checklist, questions) | **~1,200 output tokens** | **~2,000 output tokens** |

*Observed latency in `docs/AI_EVALUATION.md` on `gemini-2.5-flash`: 2.8s–5.3s across 9 scenarios.*

---

## 2. Provider Cost Comparison (Per 1,000 Analyses)

> **Note:** Provider pricing changes periodically. Figures below are planning estimates based on standard published API tiers and should be re-verified against active billing dashboards before launching paid plans.

| Provider / Model (Configured in `env.ts`) | Role in Scopely | Est. Cost / 1M Input | Est. Cost / 1M Output | Est. Cost / Analysis (1.2k in / 1.2k out) | Est. Cost / 1,000 Analyses |
| --- | --- | --- | --- | --- | --- |
| **OpenRouter (`:free` tier)** | Free-tier failover | $0.00 (rate-limited) | $0.00 (rate-limited) | $0.00 | $0.00 (unsuitable for paid SLA) |
| **Google Gemini (`gemini-2.5-flash`)** | Primary fast production | ~$0.15–$0.30 | ~$0.60–$2.50 | ~$0.0009 – $0.0034 | ~$0.90 – $3.40 |
| **Groq (`openai/gpt-oss-120b` / Llama)** | Fast failover | ~$0.15–$0.59 | ~$0.40–$0.79 | ~$0.0007 – $0.0017 | ~$0.70 – $1.70 |
| **Anthropic (`claude-3-5-haiku-latest`)** | High-reliability commercial | ~$0.80 | ~$4.00 | ~$0.0058 | ~$5.80 |

### Key Takeaway on AI Costs
- **Free-tier models (`openrouter/free`)** are useful for development and low-volume testing, **not** for reliable public launch SLAs due to strict upstream rate limits.
- Using **Gemini 2.5 Flash** or **Haiku** as commercial primary keeps **variable AI cost under $0.006 per analysis** (under ₹0.50 INR per analysis at ~₹85/USD), even with a 15% retry/failover buffer.

---

## 3. Infrastructure & Fixed Overhead Assumptions

| Item | Early Launch (0–500 MAU) | Growth (500–5,000 MAU) |
| --- | --- | --- |
| App Hosting (e.g., Vercel Hobby/Pro or Node host) | $0 – $20 / mo | $20 – $60 / mo |
| PostgreSQL (e.g., Supabase / Neon Free -> Pro) | $0 – $25 / mo | $25 – $75 / mo |
| Error Reporting & Uptime (Free tiers -> Paid) | $0 / mo | $25 – $50 / mo |
| **Estimated Fixed Infra** | **$0 – $45 / mo** | **$70 – $185 / mo** |

---

## 4. Usage Scenarios & Gross Margin Sensitivity

Assuming commercial AI cost of **$0.004 / analysis** (blended Flash/Haiku + failover) and **10% payment processing/FX overhead** on paid plans:

| User Segment | Monthly Analyses | Est. Variable AI Cost / User / Mo | Target Price Hypothesis | Est. Gross Margin (before fixed infra) |
| --- | --- | --- | --- | --- |
| **Free User** | 5 – 10 | $0.02 – $0.04 | $0 | -$0.02 to -$0.04 (acquisition cost) |
| **Pro User (Typical Freelancer)** | 20 – 40 | $0.08 – $0.16 | $12 – $19 / mo | **> 88%** |
| **Pro Heavy User** | 100 | $0.40 | $12 – $19 / mo | **> 85%** |
| **Team (3–5 seats)** | 100 – 250 | $0.40 – $1.00 | $39 – $49 / mo | **> 87%** |

### Critical Unit-Economics Guardrail
- Because variable AI cost per analysis is low (~$0.004), **abuse/bot spam on an unauthenticated free tier is the primary financial risk**, not normal freelancer usage.
- **Required before paid/public scale:** Persistent per-session/per-user daily quota enforcement in PostgreSQL (not just in-memory `rate-limit.ts`) and CAPTCHA/turnstile or account verification if abuse occurs.
