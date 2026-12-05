# API Contracts — Phase 2 Ready

**Status:** Design only. No endpoint is implemented in Phase 1.

Phase 1 calls `AnalysisService.analyse(input)` in-process. Phase 2 should expose the same contract over HTTP so the frontend service implementation changes without UI changes.

## 1. Analyse a project request

`POST /api/analyses`

### Request

```json
{
  "request": "Build a modern website for my coffee shop...",
  "clientName": "Optional string",
  "projectName": "Optional string"
}
```

Validation:
- `request`: string, trimmed, 20–4000 characters.
- `clientName`, `projectName`: optional, max 120 characters.
- Content type: `application/json`.
- Auth: required in Phase 2 (bearer session/token).

### Response `201 Created`

```json
{
  "data": {
    "id": "an_01J...",
    "projectTitle": "Coffee Shop Website",
    "request": "Build a modern website for my coffee shop...",
    "createdAt": "2026-12-05T16:00:00.000Z",
    "engine": "ai",
    "findings": [
      {
        "id": "f_website",
        "status": "confirmed",
        "statement": "Website requested",
        "detail": null,
        "quote": "Build a modern website for my coffee shop.",
        "category": "deliverable"
      },
      {
        "id": "f_modern",
        "status": "unclear",
        "statement": "\"Modern\"",
        "detail": "Visual style, colour direction, and layout preferences are undefined.",
        "quote": "Build a modern website for my coffee shop.",
        "category": "constraint"
      },
      {
        "id": "f_budget",
        "status": "missing",
        "statement": "Budget range",
        "detail": "Prevents over-scoping beyond what the client can fund.",
        "quote": null,
        "category": "constraint"
      }
    ],
    "questions": [],
    "brief": [],
    "deliverables": [],
    "defaultChecked": []
  },
  "meta": {
    "quoteVerification": { "checked": 8, "passed": 8, "failed": 0 },
    "model": "provider/model",
    "latencyMs": 4200,
    "warnings": []
  }
}
```

### Errors

| Status | Code | Meaning |
| --- | --- | --- |
| 400 | `INVALID_REQUEST` | Schema validation failed |
| 401 | `UNAUTHENTICATED` | Missing/expired session |
| 413 | `REQUEST_TOO_LARGE` | Over 4,000 characters |
| 422 | `ANALYSIS_UNPROCESSABLE` | Input has no analysable project content |
| 429 | `RATE_LIMITED` | Quota exceeded; include `Retry-After` |
| 502 | `PROVIDER_ERROR` | Upstream AI failure |
| 504 | `PROVIDER_TIMEOUT` | Upstream timeout |

Error envelope:

```json
{
  "error": {
    "code": "INVALID_REQUEST",
    "message": "Request must be at least 20 characters.",
    "fieldErrors": { "request": ["Request must be at least 20 characters."] }
  }
}
```

## 2. List analyses

`GET /api/analyses?cursor=...&limit=20`

Returns summaries only:

```json
{
  "data": [
    {
      "id": "an_01J...",
      "projectTitle": "Coffee Shop Website",
      "createdAt": "2026-12-05T16:00:00.000Z",
      "counts": { "confirmed": 5, "unclear": 3, "missing": 6, "questions": 6 }
    }
  ],
  "nextCursor": null
}
```

## 3. Get one analysis

`GET /api/analyses/:id` → same shape as the create response `data`, including current saved brief overrides and checklist state.

## 4. Save brief edits

`PUT /api/analyses/:id/brief`

```json
{
  "title": "Coffee Shop Website",
  "fields": { "overview": "…", "timeline": "…" }
}
```

Response: `200` with updated brief fields. Only fields present are updated.

## 5. Checklist state

`PUT /api/analyses/:id/checklist`

```json
{ "checked": ["d_responsive", "d_brand"] }
```

## 6. Export (Phase 3)

`POST /api/analyses/:id/exports` with `{ "format": "pdf" | "docx" }` → `202` with export job. Not part of Phase 1.

## 7. Non-negotiable response invariants

1. `status` is exactly one of `confirmed`, `unclear`, `missing`.
2. `quote` is a non-empty verbatim substring of `request` for confirmed/unclear.
3. `quote` is `null` for missing.
4. The server verifies quotes after generation and removes/quarantines violations.
5. No finding may be silently inferred from general knowledge. Uncertain output must use `unclear` or `missing`.
6. Questions reference a finding id or a missing field; they never invent client statements.
7. Response ordering is stable: findings grouped by status, questions by priority.

## 8. Compatibility with Phase 1 types

The Phase 1 `AnalysisResult` matches this envelope's `data`. `engine` is `"mock"` in Phase 1 and `"ai"` in Phase 2. Clients should treat unknown engines as opaque strings.
