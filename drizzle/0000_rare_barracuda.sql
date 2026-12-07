CREATE TABLE "analyses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"request_hash" varchar(64) NOT NULL,
	"engine" varchar(16) NOT NULL,
	"provider" varchar(64),
	"model" varchar(128),
	"prompt_version" varchar(32),
	"processing_status" varchar(32) NOT NULL,
	"duration_ms" integer,
	"input_tokens" integer,
	"output_tokens" integer,
	"error_code" varchar(64),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "clarification_questions" (
	"id" varchar(64) NOT NULL,
	"analysis_id" uuid NOT NULL,
	"priority" varchar(16) NOT NULL,
	"question" text NOT NULL,
	"reason" text NOT NULL,
	"related_finding_id" varchar(64),
	"label" varchar(160) NOT NULL,
	"review_status" varchar(24) DEFAULT 'open' NOT NULL,
	"client_answer" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "clarification_questions_analysis_id_id_pk" PRIMARY KEY("analysis_id","id")
);
--> statement-breakpoint
CREATE TABLE "deliverables" (
	"id" varchar(64) NOT NULL,
	"analysis_id" uuid NOT NULL,
	"title" varchar(200) NOT NULL,
	"description" text NOT NULL,
	"group_name" varchar(16) NOT NULL,
	"pending_label" varchar(32) NOT NULL,
	"is_completed" boolean DEFAULT false NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "deliverables_analysis_id_id_pk" PRIMARY KEY("analysis_id","id")
);
--> statement-breakpoint
CREATE TABLE "findings" (
	"id" varchar(64) NOT NULL,
	"analysis_id" uuid NOT NULL,
	"status" varchar(16) NOT NULL,
	"category" varchar(32) NOT NULL,
	"statement" text NOT NULL,
	"edited_statement" text,
	"detail" text,
	"quote" text,
	"quote_verified" boolean DEFAULT false NOT NULL,
	"review_state" varchar(24) DEFAULT 'unreviewed' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "findings_analysis_id_id_pk" PRIMARY KEY("analysis_id","id")
);
--> statement-breakpoint
CREATE TABLE "project_briefs" (
	"project_id" uuid PRIMARY KEY NOT NULL,
	"analysis_id" uuid,
	"title" varchar(200) NOT NULL,
	"fields_json" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "projects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_id" varchar(64) NOT NULL,
	"title" varchar(200) NOT NULL,
	"original_request" text NOT NULL,
	"status" varchar(32) DEFAULT 'draft' NOT NULL,
	"latest_analysis_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "analyses" ADD CONSTRAINT "analyses_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "clarification_questions" ADD CONSTRAINT "clarification_questions_analysis_id_analyses_id_fk" FOREIGN KEY ("analysis_id") REFERENCES "public"."analyses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "deliverables" ADD CONSTRAINT "deliverables_analysis_id_analyses_id_fk" FOREIGN KEY ("analysis_id") REFERENCES "public"."analyses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "findings" ADD CONSTRAINT "findings_analysis_id_analyses_id_fk" FOREIGN KEY ("analysis_id") REFERENCES "public"."analyses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project_briefs" ADD CONSTRAINT "project_briefs_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project_briefs" ADD CONSTRAINT "project_briefs_analysis_id_analyses_id_fk" FOREIGN KEY ("analysis_id") REFERENCES "public"."analyses"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_analyses_project_version" ON "analyses" USING btree ("project_id","version");--> statement-breakpoint
CREATE INDEX "idx_analyses_hash" ON "analyses" USING btree ("request_hash");--> statement-breakpoint
CREATE INDEX "idx_projects_session_updated" ON "projects" USING btree ("session_id","updated_at");