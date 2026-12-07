import "server-only";

import { and, desc, eq } from "drizzle-orm";
import type {
  AnalysisResult,
  BriefField,
  BriefFieldId,
  QuestionReviewStatus,
} from "@/types/analysis";
import { getDb, type ScopelyDb } from "../index";
import {
  analyses,
  clarificationQuestions,
  deliverables,
  findings,
  projectBriefs,
  projects,
} from "../schema";
import { loadAnalysisRelations } from "./analysis-repo";

export interface ProjectSummary {
  id: string;
  title: string;
  status: string;
  latestAnalysisId: string | null;
  createdAt: string;
  updatedAt: string;
}

export async function listProjectsForSession(params: {
  sessionId: string;
  db?: ScopelyDb | null;
}): Promise<ProjectSummary[]> {
  const db = params.db ?? getDb();
  if (!db) return [];

  const rows = await db
    .select()
    .from(projects)
    .where(eq(projects.sessionId, params.sessionId))
    .orderBy(desc(projects.updatedAt))
    .limit(20);

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    status: row.status,
    latestAnalysisId: row.latestAnalysisId,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));
}

export async function getProjectWithLatestAnalysis(params: {
  sessionId: string;
  projectId: string;
  db?: ScopelyDb | null;
}): Promise<{
  project: ProjectSummary;
  analysis: AnalysisResult | null;
} | null> {
  const db = params.db ?? getDb();
  if (!db) return null;

  const projectRows = await db
    .select()
    .from(projects)
    .where(
      and(
        eq(projects.id, params.projectId),
        eq(projects.sessionId, params.sessionId),
      ),
    )
    .limit(1);

  const project = projectRows[0];
  if (!project) return null;

  const analysisRows = project.latestAnalysisId
    ? await db
        .select()
        .from(analyses)
        .where(eq(analyses.id, project.latestAnalysisId))
        .limit(1)
    : await db
        .select()
        .from(analyses)
        .where(eq(analyses.projectId, project.id))
        .orderBy(desc(analyses.version))
        .limit(1);

  const analysisRow = analysisRows[0];
  const analysis = analysisRow
    ? await loadAnalysisRelations({ db, project, analysis: analysisRow })
    : null;

  return {
    project: {
      id: project.id,
      title: project.title,
      status: project.status,
      latestAnalysisId: project.latestAnalysisId,
      createdAt: project.createdAt.toISOString(),
      updatedAt: project.updatedAt.toISOString(),
    },
    analysis,
  };
}

export async function updateProjectOrFinding(params: {
  sessionId: string;
  projectId: string;
  title?: string;
  status?: string;
  findingId?: string;
  statement?: string;
  db?: ScopelyDb | null;
}): Promise<boolean> {
  const db = params.db ?? getDb();
  if (!db) return false;

  const projectRows = await db
    .select()
    .from(projects)
    .where(
      and(
        eq(projects.id, params.projectId),
        eq(projects.sessionId, params.sessionId),
      ),
    )
    .limit(1);

  const project = projectRows[0];
  if (!project) return false;

  await db.transaction(async (tx) => {
    if (params.title !== undefined || params.status !== undefined) {
      await tx
        .update(projects)
        .set({
          ...(params.title !== undefined ? { title: params.title } : {}),
          ...(params.status !== undefined ? { status: params.status } : {}),
          updatedAt: new Date(),
        })
        .where(eq(projects.id, project.id));
    }

    if (
      params.findingId &&
      params.statement !== undefined &&
      project.latestAnalysisId
    ) {
      await tx
        .update(findings)
        .set({
          editedStatement: params.statement,
          reviewState: "edited",
        })
        .where(
          and(
            eq(findings.analysisId, project.latestAnalysisId),
            eq(findings.id, params.findingId),
          ),
        );
      await tx
        .update(projects)
        .set({ updatedAt: new Date() })
        .where(eq(projects.id, project.id));
    }
  });

  return true;
}

export async function updateProjectBrief(params: {
  sessionId: string;
  projectId: string;
  title?: string;
  fields?: Partial<Record<BriefFieldId, string>>;
  db?: ScopelyDb | null;
}): Promise<{ title: string; fields: BriefField[] } | null> {
  const db = params.db ?? getDb();
  if (!db) return null;

  const rows = await db
    .select({ project: projects, brief: projectBriefs })
    .from(projects)
    .innerJoin(projectBriefs, eq(projectBriefs.projectId, projects.id))
    .where(
      and(
        eq(projects.id, params.projectId),
        eq(projects.sessionId, params.sessionId),
      ),
    )
    .limit(1);

  const match = rows[0];
  if (!match) return null;

  const nextTitle = params.title?.trim() || match.brief.title;
  const nextFields = match.brief.fieldsJson.map((field) => {
    const override = params.fields?.[field.id];
    return override === undefined ? field : { ...field, value: override };
  });

  await db.transaction(async (tx) => {
    await tx
      .update(projectBriefs)
      .set({
        title: nextTitle,
        fieldsJson: nextFields,
        updatedAt: new Date(),
      })
      .where(eq(projectBriefs.projectId, params.projectId));

    await tx
      .update(projects)
      .set({ title: nextTitle, updatedAt: new Date() })
      .where(eq(projects.id, params.projectId));
  });

  return { title: nextTitle, fields: nextFields };
}

export async function updateQuestionReview(params: {
  sessionId: string;
  projectId: string;
  questionId: string;
  reviewStatus: QuestionReviewStatus;
  clientAnswer?: string | null;
  db?: ScopelyDb | null;
}): Promise<boolean> {
  const db = params.db ?? getDb();
  if (!db) return false;

  const projectRows = await db
    .select()
    .from(projects)
    .where(
      and(
        eq(projects.id, params.projectId),
        eq(projects.sessionId, params.sessionId),
      ),
    )
    .limit(1);

  const project = projectRows[0];
  if (!project || !project.latestAnalysisId) return false;

  const updated = await db
    .update(clarificationQuestions)
    .set({
      reviewStatus: params.reviewStatus,
      ...(params.clientAnswer !== undefined
        ? { clientAnswer: params.clientAnswer }
        : {}),
    })
    .where(
      and(
        eq(clarificationQuestions.analysisId, project.latestAnalysisId),
        eq(clarificationQuestions.id, params.questionId),
      ),
    )
    .returning({ id: clarificationQuestions.id });

  return updated.length > 0;
}

export async function updateDeliverableCompletion(params: {
  sessionId: string;
  projectId: string;
  deliverableId: string;
  isCompleted: boolean;
  db?: ScopelyDb | null;
}): Promise<boolean> {
  const db = params.db ?? getDb();
  if (!db) return false;

  const projectRows = await db
    .select()
    .from(projects)
    .where(
      and(
        eq(projects.id, params.projectId),
        eq(projects.sessionId, params.sessionId),
      ),
    )
    .limit(1);

  const project = projectRows[0];
  if (!project || !project.latestAnalysisId) return false;

  const updated = await db
    .update(deliverables)
    .set({ isCompleted: params.isCompleted })
    .where(
      and(
        eq(deliverables.analysisId, project.latestAnalysisId),
        eq(deliverables.id, params.deliverableId),
      ),
    )
    .returning({ id: deliverables.id });

  return updated.length > 0;
}

export async function deleteProjectForSession(params: {
  sessionId: string;
  projectId: string;
  db?: ScopelyDb | null;
}): Promise<boolean> {
  const db = params.db ?? getDb();
  if (!db) return false;

  const deleted = await db
    .delete(projects)
    .where(
      and(
        eq(projects.id, params.projectId),
        eq(projects.sessionId, params.sessionId),
      ),
    )
    .returning({ id: projects.id });

  return deleted.length > 0;
}
