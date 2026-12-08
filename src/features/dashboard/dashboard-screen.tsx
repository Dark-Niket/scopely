"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  CheckCircle2,
  CircleHelp,
  FileText,
  ListChecks,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { WorkspaceShell } from "@/components/workspace-shell";
import { WorkspaceSkeleton } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { SAMPLE_REQUESTS } from "@/mocks/samples";
import { MAX_REQUEST_LENGTH, validateRequest } from "@/lib/validation";
import { cn } from "@/lib/utils";
import {
  useHydrated,
  usePendingRequest,
} from "@/store/hooks";
import { useWorkspaceStore } from "@/store/workspace";
import { isMockModeEnabled } from "@/services/analysis";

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

  const mockMode = isMockModeEnabled();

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
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-gutter-lg px-gutter-md py-gutter-lg lg:px-gutter-xl lg:py-gutter-xl">
        <header className="flex max-w-3xl flex-col gap-2">
          <p className="font-label text-label-md text-secondary-text">New analysis</p>
          <h1 className="font-headline text-headline-lg text-navy">
            Turn a vague request into a clear scope.
          </h1>
          <p className="font-body text-body-md text-secondary-text text-pretty">
            Paste a client email, message, or brief. Scopely separates what was
            actually said from what still needs confirmation before you quote or
            plan the work.
          </p>
        </header>

        <div className="grid grid-cols-1 gap-gutter-lg xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="flex flex-col gap-gutter-lg">
            <section className="flex flex-col gap-gutter-md rounded-md border border-border bg-surface p-gutter-lg shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-gutter-sm">
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="request-input"
                    className="font-label text-label-lg text-navy"
                  >
                    Client Project Request
                  </label>
                  <p id="request-guidance" className="font-body text-body-sm text-secondary-text">
                    Include the business context, requested outcome, and any deadline/budget details you already have.
                  </p>
                </div>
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
                rows={8}
                maxLength={MAX_REQUEST_LENGTH}
                value={value}
                onChange={(event) => {
                  setValue(event.target.value);
                  if (error) setError(null);
                }}
                aria-invalid={error ? true : undefined}
                aria-describedby={cn(
                  "request-guidance request-hint",
                  error ? "request-error" : "",
                )}
                placeholder="Example: We need a website for our dental clinic. It should feel modern, include online booking, and launch next month. We have a logo but no copy yet..."
                className={cn(
                  "min-h-[180px] w-full resize-y rounded border bg-background p-gutter-md font-body text-body-lg text-navy placeholder:text-secondary-text focus:bg-surface focus:outline-none focus:ring-2",
                  error
                    ? "border-error focus:border-error focus:ring-error/20"
                    : "border-border focus:border-brand-blue focus:ring-brand-blue/20",
                )}
              />

              <div className="flex flex-col justify-between gap-gutter-md pt-1 sm:flex-row sm:items-end">
                <div className="flex flex-col gap-2">
                  <span
                    id="request-hint"
                    className="font-mono text-mono-sm tabular-nums text-secondary-text"
                  >
                    {value.length.toLocaleString("en-US")} /{" "}
                    {MAX_REQUEST_LENGTH.toLocaleString("en-US")} characters
                  </span>
                  <span className="inline-flex items-start gap-1.5 text-secondary-text">
                    <ShieldCheck className="mt-0.5 h-[15px] w-[15px] shrink-0" aria-hidden="true" />
                    <span className="font-body text-body-sm">
                      {mockMode
                        ? "Mock mode: this request is analysed locally in your browser and not sent to a server."
                        : "Your request is sent to Scopely's AI provider to generate the brief. Avoid pasting passwords or secrets. History is tied to this browser session."}
                    </span>
                  </span>
                </div>

                <Button
                  onClick={handleSubmit}
                  size="md"
                  className="min-h-11 px-5 py-2.5"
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
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-label text-label-md text-navy">
                    Try an example request
                  </span>
                  <p className="font-body text-body-sm text-secondary-text">
                    Use a sample to see the result format before using a real client message.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={cycleSample}
                  className="inline-flex min-h-10 items-center gap-1 font-label text-label-md text-primary hover:text-on-primary-container"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Try another example
                </button>
              </div>

              <div className="grid grid-cols-1 gap-gutter-sm md:grid-cols-3">
                {SAMPLE_REQUESTS.map((item, index) => {
                  const active = index === sampleIndex % SAMPLE_REQUESTS.length;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSampleIndex(index);
                        setValue(item.request);
                        setError(null);
                        requestAnimationFrame(() => textareaRef.current?.focus());
                      }}
                      className={cn(
                        "flex min-h-[132px] flex-col items-start justify-between gap-3 rounded-md border p-gutter-md text-left shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue",
                        active
                          ? "border-brand-blue bg-primary-container/30"
                          : "border-border bg-surface hover:border-brand-blue",
                      )}
                      aria-pressed={active}
                    >
                      <div className="flex flex-col gap-1">
                        <span className="font-label text-label-lg text-navy">
                          {item.title}
                        </span>
                        <p className="font-body text-body-sm text-secondary-text text-pretty">
                          {item.summary}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 font-label text-label-md text-primary">
                        {active ? "Selected" : "Use example"}
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          <aside className="flex flex-col gap-gutter-md">
            <section className="rounded-md border border-border bg-surface p-gutter-md shadow-sm">
              <h2 className="font-title text-title-md text-navy">How Scopely works</h2>
              <ol className="mt-3 flex flex-col gap-3">
                {[
                  { icon: FileText, text: "Paste the request exactly as the client wrote it." },
                  { icon: ListChecks, text: "Review confirmed facts, unclear wording, and missing details." },
                  { icon: CircleHelp, text: "Use the brief and questions to confirm scope before you commit." },
                ].map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.text} className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-container font-label text-label-md text-on-primary-container">
                        {index + 1}
                      </span>
                      <span className="flex items-start gap-2 font-body text-body-sm text-secondary-text">
                        <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                        <span>{item.text}</span>
                      </span>
                    </li>
                  );
                })}
              </ol>
            </section>

            <section className="rounded-md border border-border bg-surface p-gutter-md shadow-sm">
              <h2 className="font-title text-title-md text-navy">What you get</h2>
              <ul className="mt-3 flex flex-col gap-2">
                {[
                  "Confirmed requirements with evidence quotes",
                  "Unclear wording that needs a definition",
                  "Missing information marked To be confirmed",
                  "A draft brief and clarification questions",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2 font-body text-body-sm text-secondary-text">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-md border border-border bg-background p-gutter-md">
              <h2 className="font-title text-title-md text-navy">For a better result</h2>
              <ul className="mt-3 list-disc space-y-1 pl-5 font-body text-body-sm text-secondary-text">
                <li>Include who the project is for.</li>
                <li>Mention deliverables, platforms, or features.</li>
                <li>Keep vague words if the client used them — Scopely will flag them.</li>
                <li>Do not invent missing details before analysis.</li>
              </ul>
            </section>
          </aside>
        </div>
      </div>
    </WorkspaceShell>
  );
}
