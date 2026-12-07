"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Copy,
  Download,
  FileText,
  Save,
} from "lucide-react";
import { WorkspaceShell } from "@/components/workspace-shell";
import { EmptyState, WorkspaceSkeleton } from "@/components/empty-state";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Button, buttonStyles } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { buildBriefText } from "@/lib/brief";
import { copyToClipboard, cn } from "@/lib/utils";
import {
  BRIEF_FIELD_IDS,
  type BriefField,
  type BriefFieldId,
} from "@/types/analysis";
import { useCurrentAnalysisView, useHydrated } from "@/store/hooks";
import { useWorkspaceStore } from "@/store/workspace";
import { syncBriefEdit } from "@/services/analysis";
import Link from "next/link";

type SaveState = "draft" | "unsaved" | "saved";

const saveStateBadge: Record<SaveState, { label: string; tone: BadgeTone }> = {
  draft: { label: "Draft", tone: "neutral" },
  unsaved: { label: "Unsaved edits", tone: "warning" },
  saved: { label: "Saved", tone: "success" },
};

function toneForStatus(status: string): BadgeTone {
  switch (status) {
    case "confirmed":
      return "success";
    case "partial":
    case "unclear":
      return "warning";
    default:
      return "error";
  }
}

function rowsFor(field: BriefField): number {
  if (field.id === "overview") return 3;
  if (field.id === "deliverables") return 4;
  return field.value.split("\n").length > 2 ? 3 : 2;
}

export function BriefEditorScreen() {
  const hydrated = useHydrated();
  const view = useCurrentAnalysisView();
  const saveBrief = useWorkspaceStore((state) => state.saveBrief);
  const { showToast } = useToast();

  const [title, setTitle] = useState("");
  const [values, setValues] = useState<Record<BriefFieldId, string>>(
    () =>
      Object.fromEntries(BRIEF_FIELD_IDS.map((id) => [id, ""])) as Record<
        BriefFieldId,
        string
      >,
  );
  const [saveState, setSaveState] = useState<SaveState>("draft");
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);

  const initialisedFor = useRef<string | null>(null);

  useEffect(() => {
    if (!view) return;
    if (initialisedFor.current === view.analysis.id) return;
    initialisedFor.current = view.analysis.id;
    setTitle(view.briefTitle);
    setValues(
      Object.fromEntries(
        view.briefFields.map((field) => [field.id, field.value]),
      ) as Record<BriefFieldId, string>,
    );
    setSaveState("draft");
    setLastSavedAt(null);
  }, [view]);

  const draftFields = useMemo(
    () =>
      (view?.briefFields ?? []).map((field) => ({
        ...field,
        value: values[field.id] ?? "",
      })),
    [view?.briefFields, values],
  );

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
            icon={<FileText className="h-6 w-6" aria-hidden="true" />}
            title="No brief to edit"
            description="Analyse a client request first. Scopely will draft a structured brief that you can refine here."
            actionLabel="Start a new analysis"
            actionHref="/dashboard"
          />
        </div>
      </WorkspaceShell>
    );
  }

  const { analysis } = view;

  function markUnsaved() {
    setSaveState("unsaved");
  }

  function handleSave() {
    saveBrief(analysis.id, { title, fields: values });
    setSaveState("saved");
    setLastSavedAt(new Date().toISOString());
    if (analysis.projectId) {
      void syncBriefEdit(analysis.projectId, { title, fields: values })
        .then(() => showToast("Project brief saved and synced"))
        .catch(() =>
          showToast("Project brief saved locally. Sync failed.", "error"),
        );
    } else {
      showToast("Project brief saved locally");
    }
  }

  async function handleCopy() {
    const text = buildBriefText(title, draftFields);
    const copied = await copyToClipboard(text);
    showToast(
      copied
        ? "Project brief copied to clipboard"
        : "Copy failed. Select the brief text manually.",
      copied ? "success" : "error",
    );
  }

  const stateBadge = saveStateBadge[saveState];

  return (
    <WorkspaceShell>
      <div className="mx-auto flex max-w-4xl flex-col gap-gutter-lg px-gutter-md pb-24 py-gutter-lg lg:px-gutter-xl lg:py-gutter-xl">
        <header className="flex flex-col justify-between gap-gutter-md border-b border-border pb-gutter-md md:flex-row md:items-center">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-headline text-headline-lg text-navy">
                Project Brief Editor
              </h1>
              <Badge tone={stateBadge.tone}>{stateBadge.label}</Badge>
            </div>
            <p className="font-body text-body-sm text-secondary-text">
              AI-drafted starting point. Edit any section before sharing. Unconfirmed items remain visibly marked <span className="font-label text-label-md text-navy">To be confirmed</span>.
            </p>
            {lastSavedAt ? (
              <p className="font-body text-body-sm text-secondary-text">
                Last saved locally: {new Date(lastSavedAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}.
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <Button variant="secondary" onClick={handleCopy}>
              <Copy className="h-[18px] w-[18px]" aria-hidden="true" />
              Copy Brief
            </Button>

            <button
              type="button"
              disabled
              aria-disabled="true"
              title="Export is not available in this prototype"
              className={cn(
                buttonStyles({ variant: "secondary" }),
                "cursor-not-allowed bg-surface-subtle text-on-surface-subtle",
              )}
            >
              <Download className="h-[18px] w-[18px]" aria-hidden="true" />
              Export
              <span className="rounded border border-border bg-surface px-1.5 py-0.5 font-label text-label-md text-on-surface-subtle">
                Soon
              </span>
            </button>

            <Button onClick={handleSave}>
              <Save className="h-[18px] w-[18px]" aria-hidden="true" />
              Save Changes
            </Button>
          </div>
        </header>

        <article className="flex flex-col gap-gutter-lg rounded-lg border border-border bg-surface p-gutter-lg shadow-sm lg:p-gutter-xl">
          <div className="flex flex-col gap-1.5 border-b border-border pb-gutter-md">
            <label
              htmlFor="brief-title"
              className="font-label text-label-md text-secondary-text"
            >
              Project Title
            </label>
            <input
              id="brief-title"
              type="text"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                markUnsaved();
              }}
              className="w-full rounded border border-transparent bg-transparent px-2 py-1.5 font-headline text-headline-md text-navy hover:border-border focus:border-brand-blue focus:bg-background focus:outline-none focus:ring-2 focus:ring-brand-blue/20"
            />
          </div>

          {draftFields.map((field) => (
            <section key={field.id} className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={`brief-${field.id}`}
                  className="font-title text-title-md text-navy"
                >
                  {field.label}
                </label>
                <Badge tone={toneForStatus(field.status)} className="shrink-0">
                  {field.statusLabel}
                </Badge>
              </div>
              <textarea
                id={`brief-${field.id}`}
                rows={rowsFor(field)}
                value={values[field.id] ?? ""}
                onChange={(event) => {
                  const next = event.target.value;
                  setValues((current) => ({ ...current, [field.id]: next }));
                  markUnsaved();
                }}
                className="w-full rounded border border-border bg-background p-3 font-body text-body-md text-navy focus:border-brand-blue focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand-blue/20"
              />
            </section>
          ))}
        </article>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-surface px-gutter-md py-3">
          <p className="font-body text-body-sm text-secondary-text">
            {analysis.projectId
              ? "Saved in this browser. When connected, edits also sync to this workspace. Copy the brief if you need a portable version."
              : "Saved in this browser only. Copy the brief if you need a portable version."}
          </p>
          <Link
            href="/deliverables"
            className="inline-flex min-h-10 items-center gap-1 font-label text-label-md text-primary hover:text-on-primary-container"
          >
            Continue to deliverables
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </WorkspaceShell>
  );
}
