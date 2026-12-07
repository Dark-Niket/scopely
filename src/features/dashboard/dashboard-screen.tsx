"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { WorkspaceShell } from "@/components/workspace-shell";
import { WorkspaceSkeleton } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { SAMPLE_REQUESTS } from "@/mocks/samples";
import { isMockModeEnabled } from "@/services/analysis";
import { MAX_REQUEST_LENGTH, MIN_REQUEST_LENGTH, validateRequest } from "@/lib/validation";
import { trackEvent } from "@/lib/telemetry";
import { cn } from "@/lib/utils";
import {
  useHydrated,
  usePendingRequest,
} from "@/store/hooks";
import { useWorkspaceStore } from "@/store/workspace";

export function DashboardScreen() {
  const router = useRouter();
  const hydrated = useHydrated();
  const pendingRequest = usePendingRequest();
  const startAnalysis = useWorkspaceStore((state) => state.startAnalysis);

  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const initialised = useRef(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (hydrated && !initialised.current) {
      initialised.current = true;
      if (pendingRequest) setValue(pendingRequest);
    }
  }, [hydrated, pendingRequest]);

  function handleSubmit() {
    const result = validateRequest(value);
    if (!result.ok) {
      setError(result.error);
      textareaRef.current?.focus();
      return;
    }
    setError(null);
    trackEvent("project_created", { charCount: result.value.length });
    trackEvent("analysis_started", {
      charCount: result.value.length,
      mode: isMockModeEnabled() ? "mock" : "api",
    });
    startAnalysis(result.value);
    router.push("/analysis/loading");
  }

  function insertSample(sampleRequest: string) {
    setValue(sampleRequest);
    setError(null);
    requestAnimationFrame(() => {
      const textarea = textareaRef.current;
      if (!textarea) return;
      textarea.focus();
      textarea.setSelectionRange(textarea.value.length, textarea.value.length);
    });
  }

  if (!hydrated) {
    return (
      <WorkspaceShell>
        <WorkspaceSkeleton />
      </WorkspaceShell>
    );
  }

  return (
    <WorkspaceShell>
      <div className="flex min-h-[calc(100vh-3.5rem)] flex-col items-center justify-center px-gutter-md py-gutter-xl lg:min-h-screen lg:px-gutter-xl">
        <div className="flex w-full max-w-3xl flex-col gap-gutter-lg">
          <header className="flex flex-col gap-2">
            <h1 className="font-headline text-headline-lg text-navy">
              Let&apos;s clarify your next project.
            </h1>
            <p className="font-body text-body-md text-secondary-text">
              Paste an informal client email, message, or brief below. Scopely
              will separate confirmed facts from assumptions and list what still
              needs confirmation.
            </p>
          </header>

          <section className="flex flex-col gap-gutter-md rounded-md border border-border bg-surface p-gutter-lg shadow-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <label
                htmlFor="request-input"
                className="font-label text-label-lg text-navy"
              >
                Client Project Request
              </label>
              {value.length > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setValue("");
                    setError(null);
                    textareaRef.current?.focus();
                  }}
                  className="inline-flex min-h-[40px] items-center rounded px-2 font-label text-label-md text-secondary-text transition-colors hover:text-navy"
                >
                  Clear text
                </button>
              ) : null}
            </div>

            <textarea
              ref={textareaRef}
              id="request-input"
              rows={7}
              maxLength={MAX_REQUEST_LENGTH}
              value={value}
              onChange={(event) => {
                setValue(event.target.value);
                if (error) setError(null);
              }}
              onKeyDown={(event) => {
                if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
                  event.preventDefault();
                  handleSubmit();
                }
              }}
              aria-invalid={error ? true : undefined}
              aria-describedby={cn(
                "request-hint",
                error ? "request-error" : "",
              )}
              placeholder="Paste your client's project request here..."
              className={cn(
                "w-full resize-y rounded border bg-background p-gutter-md font-body text-body-lg text-navy placeholder:text-secondary-text focus:bg-surface focus:outline-none focus:ring-2",
                error
                  ? "border-error focus:border-error focus:ring-error/20"
                  : "border-border focus:border-brand-blue focus:ring-brand-blue/20",
              )}
            />

            <div className="flex flex-col justify-between gap-gutter-md pt-1 sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-gutter-md">
                <span
                  id="request-hint"
                  className="font-mono text-mono-sm tabular-nums text-secondary-text"
                >
                  {value.length.toLocaleString("en-US")} /{" "}
                  {MAX_REQUEST_LENGTH.toLocaleString("en-US")} characters · Min{" "}
                  {MIN_REQUEST_LENGTH}
                </span>
                <span className="inline-flex items-center gap-1.5 text-secondary-text">
                  <ShieldCheck className="h-[15px] w-[15px]" aria-hidden="true" />
                  <span className="font-body text-body-sm">
                    {isMockModeEnabled()
                      ? "Stored in this browser only."
                      : "Analysed via Scopely API and saved to your session."}
                  </span>
                </span>
              </div>

              <Button
                onClick={handleSubmit}
                size="md"
                className="px-5 py-2.5"
              >
                <Sparkles className="h-[18px] w-[18px]" aria-hidden="true" />
                Analyse Request
              </Button>
            </div>

            {error ? (
              <p
                id="request-error"
                role="alert"
                className="rounded border border-error-container bg-error-container px-3 py-2 font-body text-body-sm text-on-error-container"
              >
                {error}
              </p>
            ) : null}
          </section>

          <section
            aria-label="Example requests"
            className="flex flex-col gap-gutter-sm"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-secondary-text">
                Try an example request
              </span>
              <span className="hidden font-body text-body-sm text-secondary-text sm:inline">
                Tip: press Ctrl+Enter (or Cmd+Enter) to analyse
              </span>
            </div>

            <div className="grid grid-cols-1 gap-gutter-sm md:grid-cols-3">
              {SAMPLE_REQUESTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => insertSample(item.request)}
                  className="flex min-h-[40px] flex-col justify-between gap-2 rounded-md border border-border bg-surface p-gutter-md text-left shadow-sm transition-colors hover:border-brand-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
                >
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-label-lg text-navy">
                      {item.title}
                    </span>
                    <p className="line-clamp-2 font-body text-body-sm text-secondary-text text-pretty">
                      {item.summary}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 font-label text-label-md text-primary">
                    Insert example
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
    </WorkspaceShell>
  );
}
