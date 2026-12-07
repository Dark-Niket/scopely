# API Contracts — Scopely Phase 2 (`/api/v1`)

**Status:** Phase 2 Specification (M0)
**Base Path:** `/api/v1`
**Content-Type:** `application/json`
**Session:** `scopely_session` `HttpOnly` cookie (auto-issued if absent)

## 1. Health Check

### `GET /api/v1/health`
Returns service readiness (`status: "ok" | "degraded"`, `aiConfigured: boolean`, `databaseConfigured: boolean`). Never exposes secrets.

## 2. Analyses

### `POST /api/v1/analyses`
Submit a project request for AI analysis and persist the resulting project & analysis.

**Request:**
```json
{
  "request": "Build a modern website for my coffee shop...",
  "projectTitle": "Optional custom title",
  "forceRefresh": false
}
```
- `request`: string, trimmed, 20–4,000 characters.
- `projectTitle`: optional string, max 200 characters.
- `forceRefresh`: optional boolean (default `false`).

**Response `201 Created` (or `200 OK` if served from cache):**
```json
{
  "data": {
    "id": "uuid",
    "projectId": "uuid",
    "projectTitle": "Coffee Shop Website",
    "request": "Build a modern website for my coffee shop...",
    "createdAt": "2026-12-07T09:00:00.000Z",
    "engine": "ai",
    "source": "ai",
    "metadata": {
      "provider": "anthropic",
      "model": "claude-3-5-haiku-latest",
      "promptVersion": "scope-analysis-v1",
      "durationMs": 1840,
      "tokenUsage": { "inputTokens": 620, "outputTokens": 980, "totalTokens": 1600 },
      "cached": false
    },
    "findings": [],
    "questions": [],
    "brief": [],
    "deliverables": [],
    "defaultChecked": []
  }
}
```

### `GET /api/v1/analyses/:id`
Retrieve a stored analysis owned by the current session. Returns `200 OK` or `404`.

## 3. Projects

### `GET /api/v1/projects`
List projects owned by the current session, ordered by `updatedAt DESC` (limit 20).

### `POST /api/v1/projects`
Create a project record without running AI analysis.

### `GET /api/v1/projects/:id`
Retrieve project details + latest analysis + brief + deliverables + questions. Returns `404` / `403` if not owned.

### `PATCH /api/v1/projects/:id`
Update `title` or `status` (`draft | in_review | clarified | archived`), or update a finding statement (`findingId`, `statement`).

### `DELETE /api/v1/projects/:id`
Delete a project and cascade-delete all associated analyses, findings, questions, deliverables, and briefs.

## 4. Brief, Questions & Deliverables

### `GET /api/v1/projects/:id/brief`
Retrieve the editable project brief.

### `PATCH /api/v1/projects/:id/brief`
Save edits to `title` and/or `fields` (`Partial<Record<BriefFieldId, string>>`). Never triggers AI re-analysis.

### `GET /api/v1/projects/:id/questions`
Retrieve clarification questions for the project's latest analysis.

### `PATCH /api/v1/projects/:id/questions/:questionId`
Update `reviewStatus` (`open | sent | resolved | dismissed`) and optional `clientAnswer`.

### `PATCH /api/v1/projects/:id/deliverables/:deliverableId`
Toggle or set `isCompleted` (`boolean`) on a deliverable checklist item.
