"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Clock, History, Plus } from "lucide-react";
import { WorkspaceShell } from "@/components/workspace-shell";
import { EmptyState, WorkspaceSkeleton } from "@/components/empty-state";
import { Button, buttonStyles } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { countsForAnalysis } from "@/lib/selectors";
import { relativeDate, formatDate } from "@/lib/utils";
import {
  fetchProjectAnalysis,
  fetchProjects,
  isMockModeEnabled,
  type RemoteProjectSummary,
} from "@/services/analysis";
import { useAnalyses, useCurrentAnalysis, useHydrated } from "@/store/hooks";
import { useWorkspaceStore } from "@/store/workspace";

export function RecentScreen() {
  const router = useRouter();
  const hydrated = useHydrated();
  const analyses = useAnalyses();
  const current = useCurrentAnalysis();
  const loadAnalysis = useWorkspaceStore((state) => state.loadAnalysis);
  const addAnalysis = useWorkspaceStore((state) => state.addAnalysis);
  const { showToast } = useToast();

  const [remoteProjects, setRemoteProjects] = useState<RemoteProjectSummary[]>(
    [],
  );
  const [openingId, setOpeningId] = useState<string | null>(null);

  useEffect(() => {
    if (!hydrated || isMockModeEnabled()) return;
    let active = true;
    void fetchProjects()
      .then((items) => {
        if (active) setRemoteProjects(items);
      })
      .catch(() => {
        // Silent fallback to local cache if server DB is unavailable
      });
    return () => {
      active = false;
    };
  }, [hydrated]);

  if (!hydrated) {
    return (
      <WorkspaceShell>
        <WorkspaceSkeleton />
      </WorkspaceShell>
    );
  }

  const localProjectIds = new Set(
    analyses.map((a) => a.projectId).filter((id): id is string => Boolean(id)),
  );
  const serverOnlyProjects = remoteProjects.filter(
    (p) => !localProjectIds.has(p.id),
  );
  const hasAny = analyses.length > 0 || serverOnlyProjects.length > 0;

  async function openRemoteProject(projectId: string) {
    setOpeningId(projectId);
    try {
      const data = await fetchProjectAnalysis(projectId);
      if (!data.analysis) {
        showToast("No saved analysis found for this project", "error");
        return;
      }
      addAnalysis(data.analysis);
      router.push("/analysis/results");
    } catch {
      showToast("Could not load project from server", "error");
    } finally {
      setOpeningId(null);
    }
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
              {isMockModeEnabled()
                ? "Analyses saved in this browser. Up to eight are kept locally."
                : "Recent projects saved in your session and local workspace."}
            </p>
          </div>
          <Link href="/dashboard" className={buttonStyles({ size: "md" })}>
            <Plus className="h-[18px] w-[18px]" aria-hidden="true" />
            New Analysis
          </Link>
        </header>

        {!hasAny ? (
          <EmptyState
            icon={<History className="h-6 w-6" aria-hidden="true" />}
            title="No recent analyses"
            description="Once you analyse a request it appears here, with your edits and checklist progress saved."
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

            {serverOnlyProjects.map((project) => (
              <li key={project.id}>
                <div className="flex flex-col justify-between gap-gutter-md rounded-md border border-border bg-surface p-gutter-md shadow-sm md:flex-row md:items-center">
                  <div className="flex min-w-0 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-title text-title-md text-navy">
                        {project.title}
                      </h2>
                      <span className="rounded-full border border-border bg-surface-subtle px-2 py-0.5 font-label text-label-md text-secondary-text">
                        Server
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-gutter-md pt-1 font-body text-body-sm text-secondary-text">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span title={formatDate(project.updatedAt)}>
                          {relativeDate(project.updatedAt)}
                        </span>
                      </span>
                    </div>
                  </div>

                  <Button
                    variant="secondary"
                    size="md"
                    disabled={openingId === project.id}
                    onClick={() => void openRemoteProject(project.id)}
                    className="w-fit shrink-0"
                  >
                    {openingId === project.id ? "Loading..." : "Open project"}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {hasAny ? (
          <div className="rounded-md border border-border bg-surface px-gutter-md py-3">
            <p className="font-body text-body-sm text-secondary-text">
              {isMockModeEnabled()
                ? "History is device-local. Clearing site data removes every saved analysis."
                : "Up to eight recent analyses are cached locally; server projects remain tied to your session cookie."}
            </p>
          </div>
        ) : null}
      </div>
    </WorkspaceShell>
  );
}
