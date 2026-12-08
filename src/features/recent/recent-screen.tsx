"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Clock, History, Plus, Trash2 } from "lucide-react";
import { WorkspaceShell } from "@/components/workspace-shell";
import { EmptyState, WorkspaceSkeleton } from "@/components/empty-state";
import { Button, buttonStyles } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { countsForAnalysis } from "@/lib/selectors";
import { relativeDate, formatDate } from "@/lib/utils";
import { useAnalyses, useCurrentAnalysis, useHydrated } from "@/store/hooks";
import { useWorkspaceStore } from "@/store/workspace";

export function RecentScreen() {
  const hydrated = useHydrated();
  const analyses = useAnalyses();
  const current = useCurrentAnalysis();
  const loadAnalysis = useWorkspaceStore((state) => state.loadAnalysis);
  const clearWorkspace = useWorkspaceStore((state) => state.clearWorkspace);
  const { showToast } = useToast();
  const [confirmClear, setConfirmClear] = useState(false);

  if (!hydrated) {
    return (
      <WorkspaceShell>
        <WorkspaceSkeleton />
      </WorkspaceShell>
    );
  }

  return (
    <WorkspaceShell>
      <div className="mx-auto flex max-w-4xl flex-col gap-gutter-lg px-gutter-md py-gutter-lg lg:px-gutter-xl lg:py-gutter-xl">
        <header className="flex flex-col justify-between gap-gutter-md border-b border-border pb-gutter-md md:flex-row md:items-center">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-lg text-navy">
              Recent Activity
            </h1>
            <p className="font-body text-body-sm text-secondary-text">
              Recent analyses saved on this device. Up to eight are kept here for quick access.
            </p>
          </div>
          <Link href="/dashboard" className={buttonStyles({ size: "md" })}>
            <Plus className="h-[18px] w-[18px]" aria-hidden="true" />
            New Analysis
          </Link>
        </header>

        {analyses.length === 0 ? (
          <EmptyState
            icon={<History className="h-6 w-6" aria-hidden="true" />}
            title="No recent analyses"
            description="Once you analyse a request it appears here, with your edits and checklist progress saved in this browser."
            actionLabel="Analyse your first request"
            actionHref="/dashboard"
          />
        ) : (
          <ul className="flex flex-col gap-gutter-sm">
            {analyses.map((analysis) => {
              const counts = countsForAnalysis(analysis);
              const isCurrent = current?.id === analysis.id;
              return (
                <li key={analysis.id}>
                  <div className="flex flex-col justify-between gap-gutter-md rounded-md border border-border bg-surface p-gutter-md shadow-sm md:flex-row md:items-center">
                    <div className="flex min-w-0 flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-title text-title-md text-navy">
                          {analysis.projectTitle}
                        </h2>
                        {isCurrent ? (
                          <span className="rounded-full bg-primary-container px-2 py-0.5 font-label text-label-md text-on-primary-container">
                            Open
                          </span>
                        ) : null}
                      </div>
                      <p className="line-clamp-2 font-body text-body-sm text-secondary-text">
                        {analysis.request}
                      </p>
                      <div className="flex flex-wrap items-center gap-gutter-md pt-1 font-body text-body-sm text-secondary-text">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          <span title={formatDate(analysis.createdAt)}>
                            {relativeDate(analysis.createdAt)}
                          </span>
                        </span>
                        <span>{counts.confirmed} confirmed</span>
                        <span>{counts.unclear} unclear</span>
                        <span>{counts.missing} missing</span>
                        <span>{counts.questions} questions</span>
                      </div>
                    </div>

                    <Link
                      href="/analysis/results"
                      onClick={() => loadAnalysis(analysis.id)}
                      className={buttonStyles({
                        variant: isCurrent ? "secondary" : "primary",
                        size: "md",
                        className: "w-fit shrink-0",
                      })}
                    >
                      {isCurrent ? "Reopen results" : "Open analysis"}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {analyses.length > 0 ? (
          <div className="flex flex-col justify-between gap-gutter-sm rounded-md border border-border bg-surface px-gutter-md py-3 sm:flex-row sm:items-center">
            <p className="font-body text-body-sm text-secondary-text">
              Recent activity is stored on this device for convenience. Clearing site data removes local history. If server sync is unavailable, this device may be the only copy.
            </p>
            {confirmClear ? (
              <div className="flex shrink-0 items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setConfirmClear(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    clearWorkspace();
                    setConfirmClear(false);
                    showToast("Local workspace history cleared");
                  }}
                >
                  Confirm Clear
                </Button>
              </div>
            ) : (
              <Button
                variant="tertiary"
                size="sm"
                className="w-fit shrink-0"
                onClick={() => setConfirmClear(true)}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Clear local history
              </Button>
            )}
          </div>
        ) : null}
      </div>
    </WorkspaceShell>
  );
}
