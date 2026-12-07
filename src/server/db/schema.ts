import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import type { BriefField } from "@/types/analysis";

export const projects = pgTable(
  "projects",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sessionId: varchar("session_id", { length: 64 }).notNull(),
    title: varchar("title", { length: 200 }).notNull(),
    originalRequest: text("original_request").notNull(),
    status: varchar("status", { length: 32 }).notNull().default("draft"),
    latestAnalysisId: uuid("latest_analysis_id"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("idx_projects_session_updated").on(table.sessionId, table.updatedAt),
  ],
);

export const analyses = pgTable(
  "analyses",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    version: integer("version").notNull().default(1),
    requestHash: varchar("request_hash", { length: 64 }).notNull(),
    engine: varchar("engine", { length: 16 }).notNull(),
    provider: varchar("provider", { length: 64 }),
    model: varchar("model", { length: 128 }),
    promptVersion: varchar("prompt_version", { length: 32 }),
    processingStatus: varchar("processing_status", { length: 32 }).notNull(),
    durationMs: integer("duration_ms"),
    inputTokens: integer("input_tokens"),
    outputTokens: integer("output_tokens"),
    errorCode: varchar("error_code", { length: 64 }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("idx_analyses_project_version").on(table.projectId, table.version),
    index("idx_analyses_hash").on(table.requestHash),
  ],
);

export const findings = pgTable(
  "findings",
  {
    id: varchar("id", { length: 64 }).notNull(),
    analysisId: uuid("analysis_id")
      .notNull()
      .references(() => analyses.id, { onDelete: "cascade" }),
    status: varchar("status", { length: 16 }).notNull(),
    category: varchar("category", { length: 32 }).notNull(),
    statement: text("statement").notNull(),
    editedStatement: text("edited_statement"),
    detail: text("detail"),
    quote: text("quote"),
    quoteVerified: boolean("quote_verified").notNull().default(false),
    reviewState: varchar("review_state", { length: 24 })
      .notNull()
      .default("unreviewed"),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [primaryKey({ columns: [table.analysisId, table.id] })],
);

export const clarificationQuestions = pgTable(
  "clarification_questions",
  {
    id: varchar("id", { length: 64 }).notNull(),
    analysisId: uuid("analysis_id")
      .notNull()
      .references(() => analyses.id, { onDelete: "cascade" }),
    priority: varchar("priority", { length: 16 }).notNull(),
    question: text("question").notNull(),
    reason: text("reason").notNull(),
    relatedFindingId: varchar("related_finding_id", { length: 64 }),
    label: varchar("label", { length: 160 }).notNull(),
    reviewStatus: varchar("review_status", { length: 24 })
      .notNull()
      .default("open"),
    clientAnswer: text("client_answer"),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [primaryKey({ columns: [table.analysisId, table.id] })],
);

export const deliverables = pgTable(
  "deliverables",
  {
    id: varchar("id", { length: 64 }).notNull(),
    analysisId: uuid("analysis_id")
      .notNull()
      .references(() => analyses.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 200 }).notNull(),
    description: text("description").notNull(),
    groupName: varchar("group_name", { length: 16 }).notNull(),
    pendingLabel: varchar("pending_label", { length: 32 }).notNull(),
    isCompleted: boolean("is_completed").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [primaryKey({ columns: [table.analysisId, table.id] })],
);

export const projectBriefs = pgTable("project_briefs", {
  projectId: uuid("project_id")
    .primaryKey()
    .references(() => projects.id, { onDelete: "cascade" }),
  analysisId: uuid("analysis_id").references(() => analyses.id, {
    onDelete: "set null",
  }),
  title: varchar("title", { length: 200 }).notNull(),
  fieldsJson: jsonb("fields_json").$type<BriefField[]>().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
