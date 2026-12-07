"use client";

import Link from "next/link";
import { ClipboardList, MessageSquare } from "lucide-react";
import { WorkspaceShell } from "@/components/workspace-shell";
import { EmptyState, WorkspaceSkeleton } from "@/components/empty-state";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  useCheckedDeliverables,
  useCurrentAnalysisView,
  useHydrated,
} from "@/store/hooks";
import { useWorkspaceStore } from "@/store/workspace";
import { syncDeliverableStatus } from "@/services/analysis";
import { useToast } from "@/components/ui/toast";
import type { Deliverable } from "@/types/analysis";

function toneForDeliverable(item: Deliverable): BadgeTone {
  if (item.pendingLabel === "Confirmed") return "success";
  if (item.pendingLabel === "Pending") return "warning";
  return "error";
}

export function ChecklistScreen() {
  const hydrated = useHydrated();
  const view = useCurrentAnalysisView();
  const toggleDeliverable = useWorkspaceStore(
    (state) => state.toggleDeliverable,
  );
  const checkedIds = useCheckedDeliverables(view?.analysis.id ?? null);
  const { showToast } = useToast();

  if (!hydrated) {
    return (
      <WorkspaceShell>
        <WorkspaceSkeleton />
      </WorkspaceShell>
    );
  }

  if (!view) {
    return (
      <WorkspaceShell>
        <div className="px-gutter-md py-gutter-xl lg:px-gutter-xl">
          <EmptyState
            icon={<ClipboardList className="h-6 w-6" aria-hidden="true" />}
            title="No deliverables yet"
            description="Run an analysis to generate a checklist that separates confirmed deliverables from items awaiting client confirmation."
            actionLabel="Start a new analysis"
            actionHref="/dashboard"
          />
        </div>
      </WorkspaceShell>
    );
  }

  const { analysis, progress } = view;
  const checked = new Set(checkedIds);
  const confirmed = analysis.deliverables.filter(
    (item) => item.group === "confirmed",
  );
  const pending = analysis.deliverables.filter((item) => item.group === "pending");

  return (
    <WorkspaceShell>
      <div className="mx-auto flex max-w-4xl flex-col gap-gutter-lg px-gutter-md py-gutter-lg lg:px-gutter-xl lg:py-gutter-xl">
        <header className="flex flex-col justify-between gap-gutter-md border-b border-border pb-gutter-md md:flex-row md:items-center">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-lg text-navy">
              Deliverables Checklist
            </h1>
            <p className="font-body text-body-sm text-secondary-text">
              Track confirmed deliverables separately from items still awaiting
              client confirmation.
            </p>
          </div>
          <Link
            href="/questions"
            className={buttonStyles({
              variant: "secondary",
              size: "md",
              className: "w-fit",
            })}
          >
            <MessageSquare className="h-[18px] w-[18px]" aria-hidden="true" />
            Resolve Pending Items
          </Link>
        </header>

        <section className="flex flex-col gap-3 rounded-md border border-border bg-surface p-gutter-lg shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="font-title text-title-md text-navy">
              Checklist Progress
            </span>
            <span className="font-mono text-mono-sm tabular-nums text-navy">
              {progress.checked} of {progress.total} completed ({progress.percent}%)
            </span>
          </div>
          <div
            className="h-2.5 w-full overflow-hidden rounded-full bg-surface-subtle"
            role="progressbar"
            aria-valuenow={progress.percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Deliverables completed"
          >
            <div
              className="h-full rounded-full bg-success transition-all duration-surface-enter"
              style={{ width: `${progress.percent}%` }}
            />
          </div>
          <div className="flex flex-wrap items-center gap-gutter-md pt-1">
            <span className="inline-flex items-center gap-1.5 font-body text-body-sm text-secondary-text">
              <span
                className="h-2 w-2 rounded-full bg-success"
                aria-hidden="true"
              />
              {progress.confirmedCount} Confirmed Deliverables
            </span>
            <span className="inline-flex items-center gap-1.5 font-body text-body-sm text-secondary-text">
              <span
                className="h-2 w-2 rounded-full bg-warning"
                aria-hidden="true"
              />
              {progress.pendingCount} Pending Client Confirmation
            </span>
          </div>
        </section>

        {[
          {
            key: "confirmed",
            title: "Confirmed Deliverables",
            items: confirmed,
            dot: "bg-success",
            badge: "success" as BadgeTone,
            badgeLabel: "Confirmed",
          },
          {
            key: "pending",
            title: "Requires Client Confirmation",
            items: pending,
            dot: "bg-warning",
            badge: "warning" as BadgeTone,
            badgeLabel: "Pending",
          },
        ].map((group) => (
          <section
            key={group.key}
            aria-labelledby={`checklist-${group.key}`}
            className="overflow-hidden rounded-md border border-border bg-surface shadow-sm"
          >
            <div className="flex items-center justify-between border-b border-border bg-background px-gutter-lg py-gutter-md">
              <div className="flex items-center gap-2">
                <span
                  className={cn("h-2.5 w-2.5 rounded-full", group.dot)}
                  aria-hidden="true"
                />
                <h2
                  id={`checklist-${group.key}`}
                  className="font-title text-title-md text-navy"
                >
                  {group.title}
                </h2>
              </div>
              <Badge tone={group.badge}>{group.badgeLabel}</Badge>
            </div>

            <ul className="divide-y divide-border">
              {group.items.map((item) => {
                const isChecked = checked.has(item.id);
                return (
                  <li
                    key={item.id}
                    className="flex items-start justify-between gap-gutter-md p-gutter-md lg:px-gutter-lg"
                  >
                    <label className="flex flex-1 cursor-pointer items-start gap-3">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {
                          const nextCompleted = !isChecked;
                          toggleDeliverable(analysis.id, item.id);
                          if (analysis.projectId) {
                            void syncDeliverableStatus(
                              analysis.projectId,
                              item.id,
                              nextCompleted,
                            ).catch(() =>
                              showToast(
                                "Updated locally, but server sync failed",
                                "error",
                              ),
                            );
                          }
                        }}
                        className="mt-0.5 h-4 w-4 shrink-0 rounded border-border-strong text-primary focus:ring-brand-blue"
                      />
                      <span className="flex flex-col gap-0.5">
                        <span
                          className={cn(
                            "font-label text-label-lg text-navy",
                            isChecked && "line-through opacity-70",
                          )}
                        >
                          {item.title}
                        </span>
                        <span className="font-body text-body-sm text-secondary-text">
                          {item.description}
                        </span>
                      </span>
                    </label>
                    <Badge
                      tone={toneForDeliverable(item)}
                      className="mt-0.5 shrink-0"
                    >
                      {item.pendingLabel}
                    </Badge>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-surface px-gutter-md py-3">
          <p className="font-body text-body-sm text-secondary-text">
            Checked state is saved in this browser for this analysis.
          </p>
          <Link
            href="/brief"
            className="inline-flex items-center gap-1 font-label text-label-md text-primary hover:text-on-primary-container"
          >
            Back to project brief
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </WorkspaceShell>
  );
}
