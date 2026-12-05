# Security

## 1. Phase 1 posture

Phase 1 is a local-only prototype. No request data leaves the browser, no authentication exists, and no secrets are used. Security work still matters because the design will be extended in Phase 2.

## 2. Assets and data

- Client project request text (may contain commercial or personal information).
- Generated analysis, brief, questions.
- Local edits and checklist state.

All of it is stored in `localStorage` under `scopely-workspace-v1`. It persists until the user clears site data or uses "Clear local session" (future enhancement).

## 3. Threat considerations (Phase 1)

| Risk | Mitigation |
| --- | --- |
| XSS through pasted request | React escapes text by default; no `dangerouslySetInnerHTML`; quotes rendered as text |
| Sensitive data sent externally | No outbound product-data requests; fonts are self-hosted by build |
| Secrets committed | `.gitignore` excludes `.env*`; no secrets introduced |
| Clipboard data leak | Clipboard is only written on explicit user action |
| Malicious localStorage payload | Store validates persisted shape on read; falls back to empty workspace |
| Dependency supply chain | Small dependency set; lockfile committed; `npm audit` recommended before release |
| Malicious input causing runaway analysis | Input capped at 4,000 characters |

## 4. Phase 2 requirements (must be designed before implementation)

1. Authentication and authorisation on every analysis endpoint.
2. Request text encrypted in transit (TLS) and at rest.
3. Provider data-retention review; no training on customer data by default.
4. Server-side quote verification; never trust model output.
5. Strict schema validation of AI output with rejection/quarantine of invalid quotes.
6. Rate limiting per user/IP and request-size limits.
7. Prompt-injection resilience: treat request text as untrusted data, not instructions; output constrained by schema.
8. Audit logging without logging full client request bodies where avoidable.
9. Data deletion and export controls.
10. Security headers (CSP, HSTS, frame-ancestors, referrer policy).
11. Dependency and container scanning in CI.
12. Least-privilege provider credentials stored in a managed secret store.

## 5. Privacy notes

The product processes client communications. A production deployment should state:
- what is stored,
- for how long,
- who can access it,
- whether an AI subprocessor receives it,
- how users can delete it.

Phase 1's UI states "Your request isn't saved by default" on the dashboard. In practice the request is held in memory until analysis, then saved locally for continuity. This wording should be made precise in Phase 2 (e.g. "Saved in this browser only"). Tracked in `KNOWN_ISSUES.md`.

## 6. Secret handling

- Never commit `.env`, tokens, keys, or credentials.
- `.env.example` may document required names with empty values.
- GitHub CLI authentication is used only for repository operations.
