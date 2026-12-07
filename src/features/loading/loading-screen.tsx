"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  FileQuestion,
  Loader2,
} from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { WorkspaceSkeleton } from "@/components/empty-state";
import { Button, buttonStyles } from "@/components/ui/button";
import { getAnalysisService, isMockModeEnabled } from "@/services/analysis";
import { trackEvent } from "@/lib/telemetry";
import { useHydrated, usePendingRequest } from "@/store/hooks";
import { useWorkspaceStore } from "@/store/workspace";
import type { AnalysisResult } from "@/types/analysis";
import { cn } from "@/lib/utils";

const STEPS = [
  "Reading your request.",
  "Extracting project requirements.",
  "Identifying ambiguities.",
  "Checking missing information.",
  "Preparing your project brief.",
];

const DURATION_MS = 3400;

type Status = "working" | "error";

export function LoadingScreen() {
  const router = useRouter();
  const hydrated = useHydrated();
  const request = usePendingRequest();
  const addAnalysis = useWorkspaceStore((state) => state.addAnalysis);

  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<Status>("working");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [skip, setSkip] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const analysisPromise = useRef<Promise<AnalysisResult> | null>(null);
  const finishing = useRef(false);
  const startedAt = useRef<number>(Date.now());

  const finish = useCallback(async () => {
    if (finishing.current) return;
    finishing.current = true;
    setProgress(100);
    try {
      const pending = analysisPromise.current;
      if (!pending) throw new Error("Analysis was not started.");
      const result = await pending;
      trackEvent("analysis_completed", {
        engine: result.engine,
        durationMs: Date.now() - startedAt.current,
        findingsCount: result.findings.length,
      });
      addAnalysis(result);
      router.replace("/analysis/results");
    } catch (err) {
      finishing.current = false;
      trackEvent("analysis_failed", {
        durationMs: Date.now() - startedAt.current,
      });
      setErrorMessage(
        err instanceof Error && err.message
          ? err.message
          : "Your request is still here. Retry the analysis, or go back and edit it.",
      );
      setStatus("error");
    }
  }, [addAnalysis, router]);

  useEffect(() => {
    if (!hydrated || !request || status !== "working") return;

    let active = true;
    const controller = new AbortController();
    let resolved = false;
    const promise = getAnalysisService().analyse(request, {
      signal: controller.signal,
    });
    // Avoid an unhandled rejection before `finish` awaits the promise.
    promise
      .then(() => {
        resolved = true;
      })
      .catch(() => {
        resolved = true;
      });
    analysisPromise.current = promise;

    const started = Date.now();
    startedAt.current = started;
    setElapsedSeconds(0);
    const interval = setInterval(() => {
      if (!active) return;
      const elapsed = Date.now() - started;
      setElapsedSeconds(Math.floor(elapsed / 1000));
      const rawNext = Math.min(100, Math.round((elapsed / DURATION_MS) * 100));
      const next = resolved ? rawNext : Math.min(92, rawNext);
      setProgress(next);
      if (next >= 100 || (resolved && elapsed >= DURATION_MS)) {
        clearInterval(interval);
        void finish();
      }
    }, 80);

    return () => {
      active = false;
      controller.abort();
      clearInterval(interval);
    };
  }, [hydrated, request, status, attempt, finish]);

  useEffect(() => {
    if (skip && status === "working" && hydrated && request) {
      void finish();
    }
  }, [skip, status, hydrated, request, finish]);

  function retry() {
    finishing.current = false;
    setStatus("working");
    setProgress(0);
    setSkip(false);
    setAttempt((value) => value + 1);
  }

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-background">
        <WorkspaceSkeleton />
      </div>
    );
  }

  if (!request) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-gutter-lg bg-background p-gutter-md">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-container text-primary">
          <FileQuestion className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="max-w-md text-center">
          <h1 className="font-headline text-headline-md text-navy">
            Nothing to analyse yet
          </h1>
          <p className="mt-1.5 font-body text-body-md text-secondary-text">
            Start by pasting a client request on the dashboard. The analysis runs
            from that request.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Link href="/dashboard" className={buttonStyles({ size: "lg" })}>
            Start a new analysis
          </Link>
          <Link
            href="/recent"
            className={buttonStyles({ variant: "secondary", size: "lg" })}
          >
            View recent activity
          </Link>
        </div>
      </div>
    );
  }

  const currentStep = Math.min(STEPS.length - 1, Math.floor(progress / 20));
  const allComplete = progress >= 100;
  const activeLabel =
    progress >= 100 ? "Preparing your project brief" : STEPS[currentStep];

  return (
    <div className="flex min-h-screen flex-col justify-between p-gutter-lg">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded bg-primary text-on-primary">
            <BrandMark size={16} />
          </span>
          <span className="font-headline text-headline-sm text-navy">Scopely</span>
        </Link>
        <Link
          href="/dashboard"
          onClick={() =>
            trackEvent("analysis_abandoned", {
              elapsedSeconds,
            })
          }
          className="inline-flex min-h-[40px] items-center rounded px-2 font-label text-label-lg text-secondary-text transition-colors hover:text-navy"
        >
          Cancel
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center py-gutter-xl">
        <div className="flex w-full max-w-lg flex-col gap-gutter-lg rounded-lg border border-border bg-surface p-gutter-xl shadow-sm">
          <div className="flex flex-col items-center gap-gutter-sm text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-container text-brand-blue">
              {status === "error" ? (
                <span
                  className="font-headline text-headline-sm text-error"
                  aria-hidden="true"
                >
                  !
                </span>
              ) : (
                <Loader2
                  className="h-6 w-6 animate-spin"
                  style={{ animationDuration: "2.2s" }}
                  aria-hidden="true"
                />
              )}
            </div>
            <h1 className="mt-2 font-headline text-headline-md text-navy">
              {status === "error"
                ? "The analysis could not finish"
                : "Analysing your project request"}
            </h1>
            <p className="font-body text-body-md text-secondary-text">
              {status === "error"
                ? (errorMessage ??
                  "Your request is still here. Retry the analysis, or go back and edit it.")
                : "Separating confirmed facts from assumptions and identifying scope gaps."}
            </p>
          </div>

          {status === "error" ? (
            <div className="flex flex-col gap-gutter-md pt-2">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <Button onClick={retry} size="md">
                  Retry analysis
                </Button>
                <Link
                  href="/dashboard"
                  className={buttonStyles({ variant: "secondary", size: "md" })}
                >
                  Back to dashboard
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-navy">
                    {activeLabel}
                  </span>
                  <span className="font-mono text-mono-sm tabular-nums text-secondary-text">
                    {progress}%
                  </span>
                </div>
                <div
                  className="h-2 w-full overflow-hidden rounded-full bg-surface-subtle"
                  role="progressbar"
                  aria-valuenow={progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Analysis progress"
                >
                  <div
                    className="h-full rounded-full bg-brand-blue transition-all duration-surface-enter"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              <ul
                className="flex flex-col gap-3 border-t border-border pt-2"
                aria-label="Analysis steps"
              >
                {STEPS.map((step, index) => {
                  const complete = allComplete || index < currentStep;
                  const active = !allComplete && index === currentStep;
                  return (
                    <li key={step} className="flex items-center gap-3">
                      {complete ? (
                        <CheckCircle2
                          className="h-[18px] w-[18px] shrink-0 text-success"
                          aria-hidden="true"
                        />
                      ) : active ? (
                        <Loader2
                          className="h-[18px] w-[18px] shrink-0 animate-spin text-brand-blue"
                          aria-hidden="true"
                        />
                      ) : (
                        <Circle
                          className="h-[18px] w-[18px] shrink-0 text-border-strong"
                          aria-hidden="true"
                        />
                      )}
                      <span
                        className={cn(
                          "font-body text-body-md",
                          active
                            ? "font-label text-label-lg text-navy"
                            : complete
                              ? "text-navy"
                              : "text-secondary-text",
                        )}
                      >
                        {step}
                      </span>
                      <span className="sr-only">
                        {complete
                          ? "Completed"
                          : active
                            ? "In progress"
                            : "Pending"}
                      </span>
                    </li>
                  );
                })}
              </ul>

              {elapsedSeconds >= 5 && progress >= 90 ? (
                <p
                  role="status"
                  className="rounded border border-border bg-background px-3 py-2 font-body text-body-sm text-secondary-text"
                >
                  Still working ({elapsedSeconds}s) — verifying every quote against
                  your original request before displaying results.
                </p>
              ) : null}

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setSkip(true)}
                  className="inline-flex min-h-[40px] items-center gap-1 rounded px-2 font-label text-label-md text-primary hover:text-on-primary-container"
                >
                  <span>View completed results</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </>
          )}
        </div>
      </main>

      <footer className="mx-auto w-full max-w-5xl text-center">
        <span className="font-body text-body-sm text-secondary-text">
          {isMockModeEnabled()
            ? "Simulated locally in mock mode. Nothing leaves your device."
            : "Analysed securely via Scopely API. Requests are never auto-confirmed without quotes."}
        </span>
      </footer>
    </div>
  );
}
