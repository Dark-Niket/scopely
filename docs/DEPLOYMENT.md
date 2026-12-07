# Deployment

## 1. Phase 1 deployment target

The app is a standard Next.js 15 application and builds with `npm run build`. It can be deployed to any Node-capable host. No environment variables are required.

Recommended: Vercel (zero-config Next.js), or a static/Node host such as Netlify, Fly.io, or a container platform.

## 2. Local development

```bash
npm install
npm run dev        # http://localhost:3000
```

Quality gates:

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run start      # production preview
```

## 3. Build output

- `.next/` production bundle.
- Static assets under `/_next/static`.
- No server secrets, no database, no background jobs.
- Data lives in the visitor's browser.

## 4. Environment variables

None for Phase 1. Do not create or commit `.env` files.

Future Phase 2 (names only, not implemented):
- `DATABASE_URL`
- `AUTH_SECRET`
- `AI_PROVIDER_API_KEY`
- `AI_MODEL`

## 5. Deployment checklist

- [ ] `npm ci` succeeds from lockfile.
- [ ] `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` pass.
- [ ] Node 20+ runtime (22 LTS verified).
- [ ] No secrets in repository or build output.
- [ ] HTTPS enforced by host.
- [ ] Verify `/`, `/dashboard`, `/analysis/results`, `/brief`, `/deliverables`, `/questions`, `/recent`.
- [ ] Check 360px and desktop layouts.
- [ ] Confirm no external network calls for product data.
- [ ] Verify refresh persistence and empty states.
- [ ] Document deployed URL in README after release.

## 6. Rollback

Redeploy the previous successful build. Phase 1 has no migrations or persistent server data, so rollback is stateless. Browser-local data is unaffected.

## 7. Phase 2 additions

CI/CD with preview environments, database migrations, secret management, observability, rate limiting at the edge, backup/restore, incident runbook, and a formal release process.


## 8. Phase 2 Environment Variables & Migrations

Required server-only environment variables (see `.env.example`):
- `ANTHROPIC_API_KEY`: Anthropic API key for `AnthropicProvider`.
- `ANTHROPIC_MODEL`: Optional model override (default `claude-3-5-haiku-latest`).
- `DATABASE_URL`: PostgreSQL connection string (local Postgres, Supabase, or Neon).
- `SESSION_SECRET`: Optional HMAC secret for signing `scopely_session` cookies.
- `AI_PROVIDER`: `anthropic` (default) or `mock`.
- `NEXT_PUBLIC_ANALYSIS_MODE`: `api` (default) or `mock` (for offline/test mode).

### Database Migration Commands
```bash
npx drizzle-kit generate
npx drizzle-kit migrate
```
