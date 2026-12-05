# Future Scope

This document describes what Scopely could become after the Phase 1 frontend prototype. Nothing here is implemented. It is a direction, not a commitment.

## 1. Real analysis

Replace the deterministic mock with an implementation of the existing `AnalysisService` interface.

Requirements for any real engine:

- Return the same typed `AnalysisResult` contract.
- Preserve quote integrity: confirmed/unclear findings quote the request verbatim; missing findings never do.
- Never promote an assumption to confirmed.
- Remain explainable: each finding and question must be traceable to source text or an explicit gap.
- Support streaming progress and cancellation.
- Handle failure, timeouts, malformed output, and partial results without corrupting the workspace.
- Add evaluation fixtures, regression tests, and human review for prompt changes.

Likely architecture:

- Server route or edge function holds the provider key.
- Provider adapter translates the request into a schema-constrained prompt.
- Output is validated against the domain contract and quote verifier before it reaches the client.
- The client keeps the current local-first behaviour when offline.

## 2. Persistence and accounts

- Optional authentication and cloud sync.
- Workspace and brief ownership, versioning, and exports.
- Conflict handling for multi-device edits.
- Migration path from `scopely-workspace-v1`.
- Explicit data retention and deletion controls.
- Encryption at rest and least-privilege access.

Until then, the product should continue to describe itself as local-only, not "saved to your account".

## 3. Sharing and collaboration

- Read-only brief links with expiry.
- Client-facing question pages that collect answers.
- Comments and approvals on individual findings.
- Roles: owner, collaborator, client reviewer.
- Activity history and change attribution.

## 4. Export and handoff

- PDF and DOCX brief export with design-system typography.
- Markdown and plain-text export.
- CSV or checklist export.
- Copy-ready statement of work and estimate-ready scope summary.
- Optional integration with Notion, Linear, Jira, Slack, or email.

## 5. Templates

- Reusable scopes for common project types: brochure site, e-commerce, mobile app, branding, retainer.
- Template-specific missing-field checklists.
- Team defaults for tone, terminology, and acceptance criteria.
- Clearly distinguish templates from confirmed client facts.

## 6. Better scope intelligence

- Industry-aware requirement libraries.
- Risk scoring for ambiguity, missing ownership, and timeline pressure.
- Effort bands with explicit confidence, never false precision.
- Detection of conflicting statements in the request.
- Suggested assumptions that remain visibly unconfirmed until accepted.
- Comparison between two versions of a client request.
- Discovery-call transcription and import, with consent.

## 7. Question workflow

- Editable question wording.
- Answer capture linked back to the originating gap.
- Automatic status updates when an answer arrives.
- Follow-up question suggestions.
- Client-friendly formatting and tone controls.
- Bulk send through the user's own email client.

## 8. Quality and operations

- Visual regression tests.
- Cross-browser Playwright projects (Firefox, WebKit).
- Accessibility audit against WCAG 2.2 AA, including screen-reader passes.
- Performance budgets and bundle analysis.
- Error monitoring with privacy review and opt-in consent.
- Internationalisation and right-to-left support.
- Feature flags for gradual rollout.
- CI that runs typecheck, lint, unit tests, build, and e2e on every pull request.

## 9. Product analytics without surveillance

If analytics are ever added:

- Prefer aggregate, privacy-preserving signals.
- Never send raw client requests or brief content.
- Make collection opt-in or clearly disclosed.
- Document retention and provide deletion.

## 10. Explicit non-goals for now

- Generating legally binding contracts.
- Automatically quoting prices without human review.
- Replacing discovery conversations.
- Claiming certainty where the client has not confirmed scope.
