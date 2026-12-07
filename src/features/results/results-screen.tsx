"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Edit3,
  FileSearch2,
  Plus,
  Quote,
} from "lucide-react";
import { WorkspaceShell } from "@/components/workspace-shell";
import { EmptyState, WorkspaceSkeleton } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { EditFindingDialog } from "@/features/results/edit-finding-dialog";
import { cn } from "@/lib/utils";
import type { Finding, FindingStatus } from "@/types/analysis";
import { useCurrentAnalysisView, useHydrated } from "@/store/hooks";
import { useWorkspaceStore } from "@/store/workspace";
import { syncFindingEdit } from "@/services/analysis";

type Filter = "all" | FindingStatus;

const sectionMeta: Record<
  FindingStatus,
  { letter: string; title: string; dot: string; columns: string; description: string }
> = {
  confirmed: {
    letter: "A",
    title: "Confirmed Requirements",
    dot: "bg-success",
    columns: "md:grid-cols-2",
    description: "Explicitly stated in the request. Each item includes supporting evidence.",
  },
  unclear: {
    letter: "B",
    title: "Unclear Requirements",
    dot: "bg-warning",
    columns: "md:grid-cols-3",
    description: "Mentioned, but too vague to estimate or build safely without a definition.",
  },
  missing: {
    letter: "C",
    title: "Missing Information",
    dot: "bg-error",
    columns: "md:grid-cols-2",
    description: "Not found in the request. These items must be confirmed before they become scope.",
  },
};

const summaryMeta = [
  { key: "confirmed", label: "Confirmed", hint: "Backed by quotes", dot: "bg-success" },
  { key: "unclear", label: "Unclear", hint: "Needs definition", dot: "bg-warning" },
  { key: "missing", label: "Missing Info", hint: "To be confirmed", dot: "bg-error" },
] as const;

export function ResultsScreen() {
  const hydrated = useHydrated();
  const view = useCurrentAnalysisView();
  const updateFinding = useWorkspaceStore((state) => state.updateFinding);
  const { showToast } = useToast();

  const [filter, setFilter] = useState<Filter>("all");
  const [showRequest, setShowRequest] = useState(false);
  const [editing, setEditing] = useState<Finding | null>(null);

  const grouped = useMemo(() => {
    if (!view) return null;
    return {
      confirmed: view.findings.filter((item) => item.status === "confirmed"),
      unclear: view.findings.filter((item) => item.status === "unclear"),
      missing: view.findings.filter((item) => item.status === "missing"),
    };
  }, [view]);

  if (!hydrated) {
    return (
      <WorkspaceShell>
        <WorkspaceSkeleton />
      </WorkspaceShell>
    );
  }

  if (!view || !grouped) {
    return (
      <WorkspaceShell>
        <div className="px-gutter-md py-gutter-xl lg:px-gutter-xl">
          <EmptyState
            icon={<FileSearch2 className="h-6 w-6" aria-hidden="true" />}
            title="No analysis to show"
            description="Run an analysis on a client request first. Your result will appear here and stay available in this browser."
            actionLabel="Start a new analysis"
            actionHref="/dashboard"
          />
        </div>
      </WorkspaceShell>
    );
  }

  const { analysis, counts } = view;
  const total = counts.confirmed + counts.unclear + counts.missing;

  const filters: { id: Filter; label: string; count: number }[] = [
    { id: "all", label: "All", count: total },
    { id: "confirmed", label: "Confirmed", count: counts.confirmed },
    { id: "unclear", label: "Unclear", count: counts.unclear },
    { id: "missing", label: "Missing", count: counts.missing },
  ];

  const visibleStatuses: FindingStatus[] =
    filter === "all" ? ["confirmed", "unclear", "missing"] : [filter];

  return (
    <WorkspaceShell>
      <div className="mx-auto flex max-w-5xl flex-col gap-gutter-lg px-gutter-md py-gutter-lg lg:px-gutter-xl lg:py-gutter-xl">
        <header className="flex flex-col justify-between gap-gutter-md border-b border-border pb-gutter-md md:flex-row md:items-start">
          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <h1 className="font-headline text-headline-lg text-navy">
                {view.briefTitle}
              </h1>
              <Badge tone="success" dot>
                Analysis Complete
              </Badge>
              <Badge
                tone={
                  analysis.source === "mock" || analysis.engine === "mock"
                    ? "warning"
                    : "neutral"
                }
              >
                {analysis.source === "cache"
                  ? "Cached Result"
                  : analysis.engine === "mock"
                    ? "Mock Simulation"
                    : "AI Analysis"}
              </Badge>
            </div>
            <p className="font-body text-body-sm text-secondary-text">
              Review extracted findings before treating them as scope. Confirmed and unclear items are evidence-backed; missing items still need client confirmation.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => setShowRequest((value) => !value)}
              aria-expanded={showRequest}
              aria-controls="original-request-panel"
              className={buttonStyles({ variant: "secondary", size: "md" })}
            >
              <Quote className="h-[18px] w-[18px]" aria-hidden="true" />
              {showRequest ? "Hide Original Request" : "Original Request"}
            </button>
            <Link href="/dashboard" className={buttonStyles({ size: "md" })}>
              <Plus className="h-[18px] w-[18px]" aria-hidden="true" />
              New Analysis
            </Link>
          </div>
        </header>

        <section className="rounded-md border border-border bg-surface p-gutter-md shadow-sm" aria-label="How to read this analysis">
          <h2 className="font-title text-title-md text-navy">How to read this analysis</h2>
          <p className="mt-1 font-body text-body-sm text-secondary-text">
            Scopely does not guess. It separates what the client said from what still needs a decision.
          </p>
          <div className="mt-3 grid grid-cols-1 gap-gutter-sm md:grid-cols-3">
            <div className="rounded border border-border bg-background p-3">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-success" aria-hidden="true" />
                <span className="font-label text-label-lg text-navy">Confirmed</span>
              </div>
              <p className="mt-1 font-body text-body-sm text-secondary-text">Stated in the request and shown with a supporting quote.</p>
            </div>
            <div className="rounded border border-border bg-background p-3">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-warning" aria-hidden="true" />
                <span className="font-label text-label-lg text-navy">Unclear</span>
              </div>
              <p className="mt-1 font-body text-body-sm text-secondary-text">Mentioned, but the meaning is ambiguous. Define it before committing.</p>
            </div>
            <div className="rounded border border-border bg-background p-3">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-error" aria-hidden="true" />
                <span className="font-label text-label-lg text-navy">Missing</span>
              </div>
              <p className="mt-1 font-body text-body-sm text-secondary-text">Not stated. Marked <span className="font-label text-label-md text-navy">To be confirmed</span> and never treated as agreed.</p>
            </div>
          </div>
        </section>

        {showRequest ? (
          <section
            id="original-request-panel"
            className="flex animate-panel-in flex-col gap-2 rounded-md border border-border bg-surface p-gutter-md shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-secondary-text">
                Original Client Request (Verbatim)
              </span>
              <button
                type="button"
                onClick={() => setShowRequest(false)}
                className="font-label text-label-md text-secondary-text hover:text-navy"
              >
                Hide
              </button>
            </div>
            <p className="rounded border border-border bg-background p-3 font-body text-body-md text-navy text-pretty">
              &quot;{analysis.request}&quot;
            </p>
          </section>
        ) : (
          <section id="original-request-panel" className="sr-only">
            Original request: {analysis.request}
          </section>
        )}

        <section
          aria-label="Scope summary"
          className="grid grid-cols-2 items-stretch gap-gutter-md lg:grid-cols-4"
        >
          {summaryMeta.map((item) => (
            <article
              key={item.key}
              className="flex h-full flex-col gap-1 rounded-md border border-border bg-surface p-gutter-md shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-secondary-text">
                  {item.label}
                </span>
                <span
                  className={cn("h-2 w-2 rounded-full", item.dot)}
                  aria-hidden="true"
                />
              </div>
              <p className="font-headline text-headline-lg tabular-nums text-navy">
                {counts[item.key]}
              </p>
              <span className="font-body text-body-sm text-secondary-text">
                {item.hint}
              </span>
            </article>
          ))}

          <Link
            href="/questions"
            className="flex h-full flex-col gap-1 rounded-md border border-border bg-surface p-gutter-md shadow-sm transition-colors hover:border-brand-blue"
          >
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-secondary-text">
                Questions
              </span>
              <ArrowRight
                className="h-4 w-4 text-brand-blue"
                aria-hidden="true"
              />
            </div>
            <p className="font-headline text-headline-lg tabular-nums text-navy">
              {counts.questions}
            </p>
            <span className="font-body text-body-sm text-primary">
              Ready to send
            </span>
          </Link>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div
            role="tablist"
            aria-label="Filter requirements by status"
            className="flex flex-wrap items-center gap-gutter-sm"
          >
            {filters.map((item) => {
              const active = filter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(item.id)}
                  className={cn(
                    "min-h-10 rounded-full px-3 py-1.5 font-label text-label-md transition-colors duration-state-change",
                    active
                      ? "bg-navy text-on-secondary"
                      : "border border-border bg-surface text-secondary-text hover:text-navy",
                  )}
                >
                  {item.label} ({item.count})
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-x-gutter-md gap-y-2">
            <p className="font-body text-body-sm text-secondary-text">
              Next step: review gaps, then answer clarification questions.
            </p>
            <Link
              href="/brief"
              className="inline-flex min-h-10 items-center gap-1 font-label text-label-lg text-primary hover:text-on-primary-container"
            >
              <span>Open Project Brief Editor</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {visibleStatuses.map((status) => {
          const meta = sectionMeta[status];
          const items = grouped[status];
          return (
            <section
              key={status}
              aria-labelledby={`section-${status}-title`}
              className="flex flex-col gap-gutter-md"
            >
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span
                    className={cn("h-2.5 w-2.5 rounded-full", meta.dot)}
                    aria-hidden="true"
                  />
                  <h2
                    id={`section-${status}-title`}
                    className="font-headline text-headline-sm text-navy"
                  >
                    {meta.letter}. {meta.title}
                  </h2>
                  <span className="font-label text-label-md tabular-nums text-secondary-text">
                    ({items.length})
                  </span>
                </div>
                <p className="font-body text-body-sm text-secondary-text md:pl-[18px]">
                  {meta.description}
                </p>
              </div>

              <div
                className={cn(
                  "grid grid-cols-1 items-stretch gap-gutter-md",
                  meta.columns,
                )}
              >
                {items.map((finding) => (
                  <article
                    key={finding.id}
                    className="flex h-full flex-col justify-between gap-3 rounded-md border border-border bg-surface p-gutter-md shadow-sm"
                  >
                    <div className="flex flex-col gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-title text-title-md text-navy">
                          {finding.statement}
                        </h3>
                        {status === "confirmed" ? (
                          <Badge tone="success" className="shrink-0">
                            Confirmed
                          </Badge>
                        ) : status === "unclear" ? (
                          <Badge tone="warning" className="shrink-0">
                            Unclear
                          </Badge>
                        ) : (
                          <Badge tone="error" className="shrink-0">
                            To be confirmed
                          </Badge>
                        )}
                      </div>

                      {finding.detail ? (
                        <p className="font-body text-body-sm text-secondary-text">
                          {finding.detail}
                        </p>
                      ) : null}

                      {finding.quote ? (
                        <div className="rounded border border-border bg-background px-2.5 py-2">
                          <p className="font-label text-label-md text-secondary-text">
                            Evidence from request
                          </p>
                          <p className="mt-1 font-body text-body-sm text-navy">
                            &quot;{finding.quote}&quot;
                          </p>
                        </div>
                      ) : null}
                    </div>

                    {status !== "missing" ? (
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <p className="font-body text-body-sm text-secondary-text">
                          {status === "unclear"
                            ? "Needs a clear client answer."
                            : "Quote-backed from the original request."}
                        </p>
                        <button
                          type="button"
                          onClick={() => setEditing(finding)}
                          className="inline-flex min-h-10 items-center gap-1 rounded px-1 font-label text-label-md text-secondary-text hover:text-navy"
                        >
                          <Edit3 className="h-4 w-4" aria-hidden="true" />
                          <span>Edit</span>
                          <span className="sr-only">
                            statement for {finding.statement}
                          </span>
                        </button>
                      </div>
                    ) : (
                      <div className="border-t border-border pt-2">
                        <p className="font-label text-label-md text-error">No quote found in the request</p>
                        <p className="mt-0.5 font-body text-body-sm text-secondary-text">
                          This was not stated by the client. Confirm it before treating it as scope.
                        </p>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </section>
          );
        })}

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-surface px-gutter-md py-3">
          <p className="font-body text-body-sm text-secondary-text">
            {analysis.source === "mock" || analysis.engine === "mock"
              ? "Mock simulation: useful for checking the workflow. Review before sending to a client."
              : analysis.source === "cache"
                ? "Cached result: loaded from a previous matching analysis. Review it against the current context."
                : "AI-generated draft: evidence-backed, but still needs human review before it becomes scope."}
          </p>
          <Link
            href="/questions"
            className="inline-flex min-h-10 items-center gap-1 font-label text-label-md text-primary hover:text-on-primary-container"
          >
            Review clarification questions
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {editing ? (
        <EditFindingDialog
          finding={editing}
          onClose={() => setEditing(null)}
          onSave={(statement) => {
            updateFinding(analysis.id, editing.id, statement);
            const findingId = editing.id;
            setEditing(null);
            if (analysis.projectId) {
              void syncFindingEdit(analysis.projectId, findingId, statement)
                .then(() => showToast("Finding updated and synced"))
                .catch(() =>
                  showToast("Finding saved locally. Sync failed.", "error"),
                );
            } else {
              showToast("Finding updated locally");
            }
          }}
        />
      ) : null}
    </WorkspaceShell>
  );
}
