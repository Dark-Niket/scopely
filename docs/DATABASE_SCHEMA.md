# Database Schema — Scopely Phase 2

**Engine:** PostgreSQL 15+
**ORM:** Drizzle ORM (`src/server/db/schema.ts`)
**Migrations:** `drizzle/` managed via `drizzle-kit`

## 1. Entity Relationship Diagram

```mermaid
erDiagram
  projects ||--o{ analyses : has
  projects ||--o| project_briefs : has
  analyses ||--o{ findings : contains
  analyses ||--o{ clarification_questions : contains
  analyses ||--o{ deliverables : contains
  findings ||--o{ clarification_questions : referenced_by
```

## 2. Tables

### `projects`
| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `uuid` | PK, default `gen_random_uuid()` | Project identifier |
| `session_id` | `varchar(64)` | NOT NULL, indexed | Anonymous workspace session owner |
| `title` | `varchar(200)` | NOT NULL | Editable project title |
| `original_request` | `text` | NOT NULL | Raw normalised request |
| `status` | `varchar(32)` | NOT NULL, default `'draft'` | `'draft' \| 'in_review' \| 'clarified' \| 'archived'` |
| `latest_analysis_id` | `uuid` | nullable | Points to active analysis |
| `created_at` | `timestamptz` | NOT NULL, default `now()` | |
| `updated_at` | `timestamptz` | NOT NULL, default `now()` | |

Index: `idx_projects_session_updated (session_id, updated_at DESC)`.

### `analyses`
| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `uuid` | PK, default `gen_random_uuid()` | Analysis identifier |
| `project_id` | `uuid` | FK -> `projects.id` ON DELETE CASCADE, NOT NULL | |
| `version` | `integer` | NOT NULL, default `1` | Increments per re-analysis |
| `request_hash` | `varchar(64)` | NOT NULL, indexed | SHA-256 of normalised request + promptVersion |
| `engine` | `varchar(16)` | NOT NULL | `'ai' \| 'mock'` |
| `provider` | `varchar(64)` | nullable | e.g. `'anthropic'` |
| `model` | `varchar(128)` | nullable | e.g. `'claude-3-5-haiku-latest'` |
| `prompt_version` | `varchar(32)` | nullable | e.g. `'scope-analysis-v1'` |
| `processing_status` | `varchar(32)` | NOT NULL | `'completed' \| 'failed'` |
| `duration_ms` | `integer` | nullable | Server-measured latency |
| `input_tokens` | `integer` | nullable | |
| `output_tokens` | `integer` | nullable | |
| `error_code` | `varchar(64)` | nullable | Populated on failure |
| `created_at` | `timestamptz` | NOT NULL, default `now()` | |

Index: `idx_analyses_project_version (project_id, version DESC)`, `idx_analyses_hash (request_hash)`.

### `findings`
| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `varchar(64)` | NOT NULL | Stable finding key within analysis |
| `analysis_id` | `uuid` | FK -> `analyses.id` ON DELETE CASCADE, NOT NULL | |
| `status` | `varchar(16)` | NOT NULL | `'confirmed' \| 'unclear' \| 'missing'` |
| `category` | `varchar(32)` | NOT NULL | FindingCategory |
| `statement` | `text` | NOT NULL | Original generated statement |
| `edited_statement` | `text` | nullable | User-edited override |
| `detail` | `text` | nullable | Explanation / ambiguity note |
| `quote` | `text` | nullable | Verbatim substring or `null` for `missing` |
| `quote_verified` | `boolean` | NOT NULL, default `false` | Server verification result |
| `review_state` | `varchar(24)` | NOT NULL, default `'unreviewed'` | `'unreviewed' \| 'accepted' \| 'edited'` |
| `sort_order` | `integer` | NOT NULL, default `0` | |

Composite PK: `(analysis_id, id)`.

### `clarification_questions`
| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `varchar(64)` | NOT NULL | Question key |
| `analysis_id` | `uuid` | FK -> `analyses.id` ON DELETE CASCADE, NOT NULL | |
| `priority` | `varchar(16)` | NOT NULL | `'high' \| 'medium' \| 'low'` |
| `question` | `text` | NOT NULL | |
| `reason` | `text` | NOT NULL | |
| `related_finding_id` | `varchar(64)` | nullable | |
| `label` | `varchar(160)` | NOT NULL | |
| `review_status` | `varchar(24)` | NOT NULL, default `'open'` | `'open' \| 'sent' \| 'resolved' \| 'dismissed'` |
| `client_answer` | `text` | nullable | Optional notes/answer recorded by user |
| `sort_order` | `integer` | NOT NULL, default `0` | |

Composite PK: `(analysis_id, id)`.

### `deliverables`
| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `varchar(64)` | NOT NULL | Deliverable key |
| `analysis_id` | `uuid` | FK -> `analyses.id` ON DELETE CASCADE, NOT NULL | |
| `title` | `varchar(200)` | NOT NULL | |
| `description` | `text` | NOT NULL | |
| `group_name` | `varchar(16)` | NOT NULL | `'confirmed' \| 'pending'` |
| `pending_label` | `varchar(32)` | NOT NULL | `'Confirmed' \| 'Pending' \| 'To be confirmed'` |
| `is_completed` | `boolean` | NOT NULL, default `false` | User checklist state |
| `sort_order` | `integer` | NOT NULL, default `0` | |

Composite PK: `(analysis_id, id)`.

### `project_briefs`
| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `project_id` | `uuid` | PK, FK -> `projects.id` ON DELETE CASCADE | One active brief per project |
| `analysis_id` | `uuid` | FK -> `analyses.id` ON DELETE SET NULL, nullable | Source analysis |
| `title` | `varchar(200)` | NOT NULL | |
| `fields_json` | `jsonb` | NOT NULL | Array of `BriefField` objects |
| `updated_at` | `timestamptz` | NOT NULL, default `now()` | |
