# Competitive Analysis — Scopely

**Research Date:** 2026-12-08  
**Methodology:** Publicly available product documentation, pricing pages, and market summaries (cited below). Verified competitor capabilities are separated from positioning assumptions.

---

## 1. Competitive Landscape Overview

Scopely operates in the **pre-project scope clarification & brief structuring** space, adjacent to four categories:
1. **General-Purpose LLMs** (ChatGPT, Claude)
2. **AI PRD & Product Spec Tools** (ChatPRD, Notion AI)
3. **AI SOW / Agency Scoping Generators** (Taskip, ScopeStack, Peacebox Studio)
4. **Enterprise Requirements QA & Sizing** (ScopeMaster)

---

## 2. Competitor Matrix (Verified Capabilities)

| Tool | Target User | Core Capability (Verified) | Pricing Model (Verified) | Key Difference vs. Scopely |
| --- | --- | --- | --- | --- |
| **ChatGPT / Claude** (with Projects) | General / Freelancers / Agencies | Open-ended chat, custom instructions, uploaded templates/rate cards, transcript summarisation. | Freemium; ~$20/mo Pro tiers. | No built-in verbatim substring verification, no dedicated Confirmed/Unclear/Missing UI, requires manual prompting each time. |
| **ChatPRD** (`chatprd.ai`) | Product Managers & Startup Founders | Generates PRDs, user stories, GTM briefs; CPO-style scorecards; integrates with Notion, Linear, GitHub, Slack, Granola; MCP server support. | Free (limited); Pro ~$19/mo (~$15/mo annual); Teams ~$29–$39/seat/mo. | Built for PMs authoring PRDs and syncing to engineering tools, not freelancers auditing inbound client requests with verbatim quote checks. |
| **Notion AI** (`notion.com`) | Teams already using Notion | Workspace-native summarisation, inline drafting, database auto-fill across existing wikis/docs. | Tied to Notion workspace plans (Free, Plus ~$10/seat/mo, Business ~$20/seat/mo + AI add-on). | General workspace assistant; does not enforce scope-clarification invariants or extract structured client question lists by default. |
| **Taskip** (`taskip.net`) | Freelancers & Small Agencies | No-signup SOW generator from text descriptions; outputs objectives, deliverables, timelines, assumptions; `.docx`/`.pdf` export. | Freemium / SaaS tiers (varies by plan). | Optimised for *generating a full SOW draft* quickly; Scopely focuses on *auditing what is confirmed vs. missing* with verbatim evidence before writing an SOW. |
| **ScopeStack** (`scopestack.ai`) | Mid-to-Large IT & Digital Agencies | Historical-data-driven agency scoping, task breakdowns, margin/pricing modelling. | B2B SaaS (agency/enterprise pricing). | Heavyweight margin/pricing platform for established IT agencies; overbuilt for solo freelancers or quick lead triage. |
| **ScopeMaster** (`scopemaster.com`) | Agile / Enterprise Software Engineering | Automated QA on agile user stories (checks 360+ ambiguity/omission/security issues), COSMIC/IFPUG functional sizing, Jira/Azure DevOps sync. | Consumption-based (e.g., per-story credits, reported around £10/story in tier packages) & Per-Seat / On-Premise. | Enterprise engineering QA & function-point sizing tool; not designed for informal client emails or brief editing. |

---

## 3. Verified Strengths vs. Unvalidated Assumptions

### What is Verified About Scopely Today
- **Technical invariant:** `output-validator.ts` deterministically rejects any `confirmed` or `unclear` finding lacking a verbatim substring match in the original request, and forces `missing` findings to `quote === null`.
- **Zero-prompt-engineering workflow:** Paste request -> inspect categorised findings + side-by-side original text -> edit brief -> check deliverables -> copy prioritised questions.

### Assumptions Requiring Pilot / Market Validation
- **Willingness to switch:** Whether freelancers who already use ChatGPT/Claude will adopt a dedicated tool for scope clarification.
- **Perceived value of quote-backing:** Whether users actively notice and value verbatim quote verification enough to pay for it (or return weekly).
- **Export expectation:** Competitors like Taskip offer `.docx`/`.pdf` export; Scopely currently marks Export **Soon** and relies on clipboard copy. Pilot feedback will show if PDF/DOCX export is a launch blocker for paid conversion.

---

## 4. Strategic Positioning Takeaway

Scopely should **not** compete head-on with Notion AI (workspace knowledge) or ChatPRD (full PM lifecycle + Linear/GitHub MCP). Instead, Scopely's defensible niche is:

> **The lightweight, evidence-backed scope auditor for client-facing builders (freelancers & small agencies)**—catching hidden assumptions and drafting client-ready questions *before* a quote or SOW is written.
