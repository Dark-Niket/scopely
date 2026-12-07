import "server-only";

import { createHash, randomUUID } from "node:crypto";
import { and, asc, desc, eq } from "drizzle-orm";
import type { AnalysisResult, Finding, ClarificationQuestion, Deliverable } from "@/types/analysis";
import { getDb, type ScopelyDb } from "../index";
import {
  analyses,
  clarificationQuestions,
  deliverables,
  findings,
  projectBriefs,
  projects,
} from "../schema";

export function computeRequestHash(
  normalisedRequest: string,
  promptVersion: string,
): string {
  return createHash("sha256")
    .update(`${promptVersion}\n${normalisedRequest}`)
    .digest("hex");
}

function hydrateAnalysisResult(params: {
  project: typeof projects.$inferSelect;
  analysis: typeof analyses.$inferSelect;
  findingRows: (typeof findings.$inferSelect)[];
  questionRows: (typeof clarificationQuestions.$inferSelect)[];
  deliverableRows: (typeof deliverables.$inferSelect)[];
  briefRow: typeof projectBriefs.$inferSelect | undefined;
  cached?: boolean;
}): AnalysisResult {
  const mappedFindings: Finding[] = params.findingRows.map((row) => ({
    id: row.id,
    status: row.status as Finding["status"],
    statement: row.editedStatement ?? row.statement,
    detail: row.detail ?? undefined,
    quote: row.quote,
    evidence: {
      quote: row.quote,
      verified: row.quoteVerified,
    },
    category: row.category as Finding["category"],
  }));

  const mappedQuestions: ClarificationQuestion[] = params.questionRows.map(
    (row) => ({
      id: row.id,
      priority: row.priority as ClarificationQuestion["priority"],
      question: row.question,
      reason: row.reason,
      relatedFindingId: row.relatedFindingId,
      label: row.label,
      reviewStatus: row.reviewStatus as ClarificationQuestion["reviewStatus"],
      clientAnswer: row.clientAnswer,
    }),
  );

  const mappedDeliverables: Deliverable[] = params.deliverableRows.map(
    (row) => ({
      id: row.id,
      title: row.title,
      description: row.description,
      group: row.groupName as Deliverable["group"],
      pendingLabel: row.pendingLabel as Deliverable["pendingLabel"],
    }),
  );

  const defaultChecked = params.deliverableRows
    .filter((row) => row.isCompleted)
    .map((row) => row.id);

  return {
    id: params.analysis.id,
    projectId: params.project.id,
    projectTitle: params.briefRow?.title ?? params.project.title,
    request: params.project.originalRequest,
    createdAt: params.analysis.createdAt.toISOString(),
    engine: params.analysis.engine as "ai" | "mock",
    source: params.cached
      ? "cache"
      : (params.analysis.engine as "ai" | "mock"),
    metadata: {
      provider: params.analysis.provider ?? "unknown",
      model: params.analysis.model ?? "unknown",
      promptVersion: params.analysis.promptVersion ?? "scope-analysis-v1",
      durationMs: params.analysis.durationMs ?? 0,
      tokenUsage:
        params.analysis.inputTokens !== null &&
        params.analysis.outputTokens !== null
          ? {
              inputTokens: params.analysis.inputTokens,
              outputTokens: params.analysis.outputTokens,
              totalTokens:
                params.analysis.inputTokens + params.analysis.outputTokens,
            }
          : null,
      cached: Boolean(params.cached),
    },
    findings: mappedFindings,
    questions: mappedQuestions,
    brief: params.briefRow?.fieldsJson ?? [],
    deliverables: mappedDeliverables,
    defaultChecked,
  };
}

export async function saveNewProjectAnalysis(params: {
  sessionId: string;
  requestHash: string;
  analysis: AnalysisResult;
  db?: ScopelyDb | null;
}): Promise<AnalysisResult> {
  const db = params.db ?? getDb();
  if (!db) return params.analysis;

  const projectId = params.analysis.projectId ?? randomUUID();
  const analysisId = params.analysis.id;

  await db.transaction(async (tx) => {
    await tx.insert(projects).values({
      id: projectId,
      sessionId: params.sessionId,
      title: params.analysis.projectTitle,
      originalRequest: params.analysis.request,
      status: "draft",
      latestAnalysisId: analysisId,
    });

    await tx.insert(analyses).values({
      id: analysisId,
      projectId,
      version: 1,
      requestHash: params.requestHash,
      engine: params.analysis.engine,
      provider: params.analysis.metadata?.provider ?? null,
      model: params.analysis.metadata?.model ?? null,
      promptVersion: params.analysis.metadata?.promptVersion ?? null,
      processingStatus: "completed",
      durationMs: params.analysis.metadata?.durationMs ?? null,
      inputTokens: params.analysis.metadata?.tokenUsage?.inputTokens ?? null,
      outputTokens: params.analysis.metadata?.tokenUsage?.outputTokens ?? null,
    });

    if (params.analysis.findings.length > 0) {
      await tx.insert(findings).values(
        params.analysis.findings.map((f, index) => ({
          id: f.id,
          analysisId,
          status: f.status,
          category: f.category,
          statement: f.statement,
          detail: f.detail ?? null,
          quote: f.quote,
          quoteVerified: f.evidence?.verified ?? true,
          sortOrder: index,
        })),
      );
    }

    if (params.analysis.questions.length > 0) {
      await tx.insert(clarificationQuestions).values(
        params.analysis.questions.map((q, index) => ({
          id: q.id,
          analysisId,
          priority: q.priority,
          question: q.question,
          reason: q.reason,
          relatedFindingId: q.relatedFindingId,
          label: q.label,
          reviewStatus: q.reviewStatus ?? "open",
          sortOrder: index,
        })),
      );
    }

    if (params.analysis.deliverables.length > 0) {
      const checked = new Set(params.analysis.defaultChecked);
      await tx.insert(deliverables).values(
        params.analysis.deliverables.map((d, index) => ({
          id: d.id,
          analysisId,
          title: d.title,
          description: d.description,
          groupName: d.group,
          pendingLabel: d.pendingLabel,
          isCompleted: checked.has(d.id),
          sortOrder: index,
        })),
      );
    }

    await tx.insert(projectBriefs).values({
      projectId,
      analysisId,
      title: params.analysis.projectTitle,
      fieldsJson: params.analysis.brief,
    });
  });

  return {
    ...params.analysis,
    projectId,
  };
}

export async function findCachedAnalysis(params: {
  sessionId: string;
  requestHash: string;
  db?: ScopelyDb | null;
}): Promise<AnalysisResult | null> {
  const db = params.db ?? getDb();
  if (!db) return null;

  const rows = await db
    .select({ analysis: analyses, project: projects })
    .from(analyses)
    .innerJoin(projects, eq(analyses.projectId, projects.id))
    .where(
      and(
        eq(projects.sessionId, params.sessionId),
        eq(analyses.requestHash, params.requestHash),
        eq(analyses.processingStatus, "completed"),
      ),
    )
    .orderBy(desc(analyses.createdAt))
    .limit(1);

  const match = rows[0];
  if (!match) return null;

  return loadAnalysisRelations({
    db,
    project: match.project,
    analysis: match.analysis,
    cached: true,
  });
}

export async function getAnalysisById(params: {
  sessionId: string;
  analysisId: string;
  db?: ScopelyDb | null;
}): Promise<AnalysisResult | null> {
  const db = params.db ?? getDb();
  if (!db) return null;

  const rows = await db
    .select({ analysis: analyses, project: projects })
    .from(analyses)
    .innerJoin(projects, eq(analyses.projectId, projects.id))
    .where(
      and(
        eq(analyses.id, params.analysisId),
        eq(projects.sessionId, params.sessionId),
      ),
    )
    .limit(1);

  const match = rows[0];
  if (!match) return null;

  return loadAnalysisRelations({
    db,
    project: match.project,
    analysis: match.analysis,
    cached: false,
  });
}

export async function loadAnalysisRelations(params: {
  db: ScopelyDb;
  project: typeof projects.$inferSelect;
  analysis: typeof analyses.$inferSelect;
  cached?: boolean;
}): Promise<AnalysisResult> {
  const [findingRows, questionRows, deliverableRows, briefRows] =
    await Promise.all([
      params.db
        .select()
        .from(findings)
        .where(eq(findings.analysisId, params.analysis.id))
        .orderBy(asc(findings.sortOrder)),
      params.db
        .select()
        .from(clarificationQuestions)
        .where(eq(clarificationQuestions.analysisId, params.analysis.id))
        .orderBy(asc(clarificationQuestions.sortOrder)),
      params.db
        .select()
        .from(deliverables)
        .where(eq(deliverables.analysisId, params.analysis.id))
        .orderBy(asc(deliverables.sortOrder)),
      params.db
        .select()
        .from(projectBriefs)
        .where(eq(projectBriefs.projectId, params.project.id))
        .limit(1),
    ]);

  return hydrateAnalysisResult({
    project: params.project,
    analysis: params.analysis,
    findingRows,
    questionRows,
    deliverableRows,
    briefRow: briefRows[0],
    cached: params.cached,
  });
}
