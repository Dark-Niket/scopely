"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { WorkspaceShell } from "@/components/workspace-shell";
import { WorkspaceSkeleton } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { SAMPLE_REQUESTS } from "@/mocks/samples";
import { isMockModeEnabled } from "@/services/analysis";
import { MAX_REQUEST_LENGTH, validateRequest } from "@/lib/validation";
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
  const [sampleIndex, setSampleIndex] = useState(0);
  const initialised = useRef(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (hydrated && !initialised.current) {
      initialised.current = true;
      if (pendingRequest) setValue(pendingRequest);
    }
  }, [hydrated, pendingRequest]);

  const sample = SAMPLE_REQUESTS[sampleIndex % SAMPLE_REQUESTS.length]!;

  function handleSubmit() {
    const result = validateRequest(value);
    if (!result.ok) {
      setError(result.error);
      textareaRef.current?.focus();
      return;
    }
    setError(null);
    startAnalysis(result.value);
    router.push("/analysis/loading");
  }

  function insertSample() {
    setValue(sample.request);
    setError(null);
    requestAnimationFrame(() => {
      const textarea = textareaRef.current;
      if (!textarea) return;
      textarea.focus();
      textarea.setSelectionRange(textarea.value.length, textarea.value.length);
    });
  }

  function cycleSample() {
    const next = (sampleIndex + 1) % SAMPLE_REQUESTS.length;
    setSampleIndex(next);
    const nextSample = SAMPLE_REQUESTS[next]!;
    setValue(nextSample.request);
    setError(null);
    requestAnimationFrame(() => textareaRef.current?.focus());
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
                  className="font-label text-label-md text-secondary-text transition-colors hover:text-navy"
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
                  {MAX_REQUEST_LENGTH.toLocaleString("en-US")} characters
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
            aria-label="Example request"
            className="flex flex-col gap-gutter-sm"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-secondary-text">
                Try an example request
              </span>
              <button
                type="button"
                onClick={cycleSample}
                className="inline-flex items-center gap-1 font-label text-label-md text-primary hover:text-on-primary-container"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Try another example
              </button>
            </div>

            <button
              type="button"
              onClick={insertSample}
              className="flex w-full items-start justify-between gap-gutter-md rounded-md border border-border bg-surface p-gutter-md text-left shadow-sm transition-colors hover:border-brand-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
            >
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-lg text-navy">
                  {sample.title}
                </span>
                <p className="font-body text-body-sm text-secondary-text text-pretty">
                  {sample.summary}
                </p>
              </div>
              <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 font-label text-label-md text-primary">
                Insert
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </button>
          </section>
        </div>
      </div>
    </WorkspaceShell>
  );
}
