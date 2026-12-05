# Contributing to Scopely

Thanks for taking a look. This repository is a Phase 1 frontend prototype, so contributions should respect the phase boundary and the product invariant described below.

## 1. Setup

```bash
npm install
npm run dev
```

Requires Node.js 20+ (developed on Node 22). No environment variables are needed. There is no backend.

Useful checks before opening a pull request:

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e
```

For browser tests, install Chromium once:

```bash
npx playwright install chromium
```

## 2. The non-negotiable invariant

Do not allow assumptions to become confirmed requirements.

- Confirmed and unclear findings must include a verbatim quote from the request.
- Missing findings must not include a quote and must be labelled **To be confirmed**.
- The analyser stays deterministic in Phase 1.
- Run `npm test` after touching `src/services/analysis/`, `src/mocks/`, `src/lib/selectors.ts`, or the store.

If you are unsure whether something is confirmed, mark it unclear or missing. Never guess on the client's behalf.

## 3. Phase boundary

Phase 1 avoids:

- Backends, databases, authentication, or cloud sync
- External AI APIs or network calls at runtime
- Analytics, tracking, cookies, or third-party embeds
- Features that pretend to work

**Templates** and **Export** are intentionally disabled and marked **Soon**. Adding them is a scope expansion, not a bug fix.

## 4. Coding standards

- TypeScript strict; no `any` without a written reason.
- Keep components focused on presentation and interaction. Put analysis in the service layer and derived state in selectors.
- Use the existing design tokens; do not introduce raw hex values in components.
- Use Lucide icons, not emoji.
- Prefer accessible roles and labels; test with keyboard.
- Add comments for non-obvious decisions, not for restating code.
- Keep imports ordered by external → internal → relative, matching existing files.
- Format with Prettier (`npm run format`).

## 5. Tests

- Add or update a unit test for domain logic changes.
- Add a component test for meaningful interaction changes.
- Extend the Playwright journey only for flows that matter end-to-end; keep it stable.
- Do not weaken assertions to make a flaky test pass. Fix the cause or document it in `docs/KNOWN_ISSUES.md`.

## 6. Persistence changes

The workspace is stored under `scopely-workspace-v1`. If you change its shape:

1. Bump the persist `version`.
2. Add a `migrate` function or safely discard incompatible data.
3. Confirm corrupt storage cannot crash the app.
4. Update `docs/DATA_MODELS.md`.

## 7. Commit style

Use imperative, scoped messages, for example:

```text
feat: add clarification question grouping
fix: preserve quote when editing a finding
docs: document local persistence limits
test: cover checklist progress rounding
```

Keep commits focused. Never force push. Do not commit build output, test artefacts, secrets, or local agent state.

## 8. Reporting issues

Include:

- What you expected
- What happened
- Exact steps to reproduce
- Browser/OS
- Whether it reproduces after clearing `scopely-workspace-v1` from localStorage

For security concerns, see `docs/SECURITY.md`. This prototype has no server, but do not paste real client data into public issues.
