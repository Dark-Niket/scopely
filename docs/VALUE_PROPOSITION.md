# Value Proposition — Scopely

## 1. Core Value Proposition

**For freelancers, consultants, and small digital agencies** who receive vague, incomplete client project requests, **Scopely** turns informal descriptions into structured, evidence-backed project briefs in seconds—highlighting what is confirmed, what is ambiguous, what is missing, and which questions to ask next.

Unlike generic AI chatbots that smooth over gaps with plausible-sounding assumptions, **Scopely enforces strict evidence traceability**: every confirmed or unclear requirement must quote the client's exact words, and every missing detail is explicitly marked **To be confirmed**.

---

## 2. Value Pillars

| Pillar | What It Means in Practice | Concrete Product Mechanism |
| --- | --- | --- |
| **1. Evidence-First Clarity** | No hallucinated agreements. You can verify every requirement against the client's own text. | Server-side quote verification (`output-validator.ts`) rejects any `confirmed` or `unclear` finding whose quote is not a verbatim substring of the original request. |
| **2. Honest Uncertainty** | Gaps are surfaced, not filled in with AI guesses. | `missing` findings enforce `quote === null` and display **To be confirmed** rather than invented budgets or deadlines. |
| **3. Ready-to-Send Questions** | Reduces pre-sales friction by turning gaps into prioritised questions. | Clarification questions are ranked (`high` / `medium` / `low`), linked to specific findings, and copyable individually or in bulk. |
| **4. Editable, Structured Output** | Bridges raw intake and final alignment without locking you in. | Editable project brief, interactive deliverables checklist, and reviewable findings/questions persisted per session. |

---

## 3. Differentiation vs. Alternatives

### vs. Generic AI Chatbots (ChatGPT, Claude)
- **Generic chatbots** tend to be helpful by *inventing* reasonable-sounding scope details (timelines, tech stacks, deliverables) unless heavily prompted, and they do not enforce verbatim substring citations or structured `To be confirmed` invariants.
- **Scopely** provides a repeatable, structured UI (Confirmed / Unclear / Missing + Original Request side-by-side + Deliverables + Questions) with programmatic quote verification—no prompt engineering required on every request.

### vs. Project Management Tools (Jira, Linear, Asana, Trello)
- **PM tools** are built to track *tasks after scope is agreed*. Putting vague client requests directly into tickets creates rework and scope creep.
- **Scopely** operates *upstream* of PM tools: it helps you align on what is actually in scope before creating a single ticket.

### vs. PRD / SOW Generators (ChatPRD, Taskip, Notion AI)
- **PRD/SOW tools** focus on expanding ideas into long-form documents or proposals.
- **Scopely** focuses specifically on **gap & ambiguity auditing** of an *existing* request with verbatim evidence, keeping the output compact and focused on client alignment.
