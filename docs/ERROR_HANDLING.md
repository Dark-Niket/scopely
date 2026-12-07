# Error Handling — Scopely Phase 2

## 1. API Error Envelope

All `/api/v1/*` error responses return a consistent JSON structure:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable message safe for UI display.",
    "details": {}
  }
}
```

## 2. Standard Error Codes & HTTP Statuses

| Code | HTTP | Cause | Client Behaviour |
| --- | --- | --- | --- |
| `VALIDATION_ERROR` | `400` | Invalid JSON, request < 20 or > 4,000 chars, invalid patch payload | Show inline field error |
| `UNAUTHORIZED` | `401` | Missing/invalid session cookie on protected mutation (if required) | Re-issue session or prompt |
| `FORBIDDEN` | `403` | Session does not own target project | Show access error |
| `NOT_FOUND` | `404` | Project, analysis, brief, or deliverable ID not found | Show empty/not-found state |
| `RATE_LIMITED` | `429` | Too many requests from session/IP | Show retry-after guidance |
| `AI_PROVIDER_ERROR` | `502` | Upstream LLM API error or invalid structured output | Show honest failure + retry button; NEVER fall back silently to mock |
| `AI_TIMEOUT` | `504` | LLM call exceeded 30s timeout | Show timeout message + retry button |
| `SERVICE_UNAVAILABLE` | `503` | Missing `DATABASE_URL` or `ANTHROPIC_API_KEY` in AI mode | Show honest configuration error |
| `INTERNAL_ERROR` | `500` | Unexpected server exception | Log structured error (no secrets/request body); show generic retry |

## 3. Frontend Rules

- `LoadingScreen` supports `AbortController` cancellation on unmount/navigation.
- Failed AI requests display the honest `error.message` and a **Retry** button.
- Mock mode (`NEXT_PUBLIC_ANALYSIS_MODE=mock`) is strictly opt-in via environment configuration and never activates as a silent fallback for a failed production AI call.
