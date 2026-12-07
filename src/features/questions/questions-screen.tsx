"use client";

import { useState } from "react";
import { Copy, MessageSquare } from "lucide-react";
import { WorkspaceShell } from "@/components/workspace-shell";
import { EmptyState, WorkspaceSkeleton } from "@/components/empty-state";
import { Badge, toneForLabel, type BadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { syncQuestionReview } from "@/services/analysis";
import { copyToClipboard } from "@/lib/utils";
import type {
  ClarificationQuestion,
  QuestionPriority,
  QuestionReviewStatus,
} from "@/types/analysis";
import { useCurrentAnalysisView, useHydrated } from "@/store/hooks";

const priorityMeta: Record<
  QuestionPriority,
  { label: string; description: string; tone: BadgeTone }
> = {
  high: {
    label: "High Priority",
    description: "Blocks accurate quoting and timeline planning",
    tone: "error",
  },
  medium: {
    label: "Medium Priority",
    description: "Defines page scope, content, and design direction",
    tone: "warning",
  },
  low: {
    label: "Low Priority",
    description: "Operational details needed before launch",
    tone: "neutral",
  },
};

const priorityOrder: QuestionPriority[] = ["high", "medium", "low"];

function groupQuestions(
  questions: ClarificationQuestion[],
): Record<QuestionPriority, ClarificationQuestion[]> {
  return {
    high: questions.filter((question) => question.priority === "high"),
    medium: questions.filter((question) => question.priority === "medium"),
    low: questions.filter((question) => question.priority === "low"),
  };
}

const REVIEW_OPTIONS: { value: QuestionReviewStatus; label: string }[] = [
  { value: "open", label: "Open" },
  { value: "sent", label: "Sent to client" },
  { value: "resolved", label: "Resolved" },
  { value: "dismissed", label: "Dismissed" },
];


export function QuestionsScreen() {
  const hydrated = useHydrated();
  const view = useCurrentAnalysisView();
  const { showToast } = useToast();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [reviewOverrides, setReviewOverrides] = useState<
    Record<string, QuestionReviewStatus>
  >({});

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
            icon={<MessageSquare className="h-6 w-6" aria-hidden="true" />}
            title="No questions to send yet"
            description="Analyse a client request to generate prioritised clarification questions for the gaps in scope."
            actionLabel="Start a new analysis"
            actionHref="/dashboard"
          />
        </div>
      </WorkspaceShell>
    );
  }

  const { analysis, counts } = view;
  const grouped = groupQuestions(analysis.questions);

  async function copySingle(question: ClarificationQuestion) {
    const copied = await copyToClipboard(question.question);
    if (copied) {
      setCopiedId(question.id);
      showToast("Question copied to clipboard");
      window.setTimeout(() => setCopiedId(null), 1600);
    } else {
      showToast("Copy failed. Select the question manually.", "error");
    }
  }

  function updateReviewStatus(
    question: ClarificationQuestion,
    next: QuestionReviewStatus,
  ) {
    setReviewOverrides((prev) => ({ ...prev, [question.id]: next }));
    if (analysis.projectId) {
      void syncQuestionReview(analysis.projectId, question.id, next)
        .then(() => showToast("Question status updated"))
        .catch(() =>
          showToast("Question status saved locally. Sync failed.", "error"),
        );
    } else {
      showToast("Question status updated locally");
    }
  }

  async function copyAll() {
    if (analysis.questions.length === 0) return;
    let number = 0;
    const sections = priorityOrder
      .filter((priority) => grouped[priority].length > 0)
      .map((priority) => {
        const lines = grouped[priority].map((question) => {
          number += 1;
          return `${number}. ${question.question}`;
        });
        return `${priorityMeta[priority].label}\n${lines.join("\n")}`;
      })
      .join("\n\n");

    const text = `Clarification Questions — ${analysis.projectTitle}\n\n${sections}`;
    const copied = await copyToClipboard(text);
    showToast(
      copied
        ? `All ${analysis.questions.length} clarification questions copied`
        : "Copy failed — select the questions manually",
      copied ? "success" : "error",
    );
  }

  return (
    <WorkspaceShell>
      <div className="mx-auto flex max-w-4xl flex-col gap-gutter-lg px-gutter-md pb-24 py-gutter-lg lg:px-gutter-xl lg:py-gutter-xl">
        <header className="flex flex-col justify-between gap-gutter-md border-b border-border pb-gutter-md md:flex-row md:items-center">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-lg text-navy">
              Client Clarification Questions
            </h1>
            <p className="font-body text-body-sm text-secondary-text">
              Prioritised, client-ready questions generated from the{" "}
              {counts.unclear} unclear statement
              {counts.unclear === 1 ? "" : "s"} and {counts.missing} missing
              field{counts.missing === 1 ? "" : "s"}.
            </p>
            <p className="font-body text-body-sm text-secondary-text">
              Copy questions to send to your client, then update each status as you get answers.
            </p>
          </div>
          <Button
            onClick={copyAll}
            className="w-fit"
            disabled={analysis.questions.length === 0}
          >
            <Copy className="h-[18px] w-[18px]" aria-hidden="true" />
            Copy All Questions
          </Button>
        </header>

        {analysis.questions.length === 0 ? (
          <div className="rounded-md border border-border bg-surface p-gutter-xl text-center shadow-sm">
            <p className="font-headline text-headline-sm text-navy">
              No clarification questions were generated
            </p>
            <p className="mt-1 font-body text-body-md text-secondary-text">
              The request did not produce any unclear or missing items. Review
              the analysis results before sending.
            </p>
          </div>
        ) : (
          priorityOrder.map((priority) => {
            const meta = priorityMeta[priority];
            const items = grouped[priority];
            if (items.length === 0) return null;
            return (
              <section
                key={priority}
                aria-labelledby={`questions-${priority}`}
                className="flex flex-col gap-gutter-md"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={meta.tone} id={`questions-${priority}`}>
                    {meta.label}
                  </Badge>
                  <span className="font-body text-body-sm text-secondary-text">
                    {meta.description}
                  </span>
                </div>

                <div className="flex flex-col gap-gutter-md">
                  {items.map((question) => {
                    const reviewStatus: QuestionReviewStatus =
                      reviewOverrides[question.id] ??
                      question.reviewStatus ??
                      "open";
                    return (
                      <article
                        key={question.id}
                        className="flex flex-col gap-3 rounded-md border border-border bg-surface p-gutter-lg shadow-sm"
                      >
                        <div className="flex items-start justify-between gap-gutter-md">
                          <p className="font-title text-title-md text-navy text-pretty">
                            {question.question}
                          </p>
                          <div className="flex shrink-0 flex-wrap items-center gap-2">
                            <label className="flex flex-col gap-1">
                              <span className="font-label text-label-md text-secondary-text">Status</span>
                              <select
                                value={reviewStatus}
                                onChange={(event) =>
                                  updateReviewStatus(
                                    question,
                                    event.target.value as QuestionReviewStatus,
                                  )
                                }
                                className="min-h-10 rounded border border-border bg-surface px-2.5 py-1.5 font-label text-label-md text-navy focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/20"
                                aria-label={`Status for question about ${question.label}`}
                              >
                                {REVIEW_OPTIONS.map((option) => (
                                  <option key={option.value} value={option.value}>
                                    {option.label}
                                  </option>
                                ))}
                              </select>
                            </label>
                            <button
                              type="button"
                              onClick={() => copySingle(question)}
                              className="mt-5 inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded border border-border bg-surface px-3 py-1.5 font-label text-label-md text-navy transition-colors hover:bg-surface-subtle"
                            >
                              <Copy className="h-4 w-4" aria-hidden="true" />
                              <span>
                                {copiedId === question.id ? "Copied" : "Copy"}
                              </span>
                              <span className="sr-only">
                                question about {question.label}
                              </span>
                            </button>
                          </div>
                        </div>
                        <div className="flex flex-col justify-between gap-2 border-t border-border pt-2 sm:flex-row sm:items-center">
                          <span className="font-body text-body-sm text-secondary-text">
                            Reason: {question.reason}
                          </span>
                          <Badge
                            tone={toneForLabel(question.label)}
                            className="w-fit shrink-0"
                          >
                            {question.label}
                          </Badge>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-surface px-gutter-md py-3">
          <p className="font-body text-body-sm text-secondary-text">
            Copy questions into an email or message. Nothing is sent automatically. Status changes help you track follow-up; they do not message the client.
          </p>
          <span className="font-label text-label-md text-secondary-text">
            {analysis.questions.length} question
            {analysis.questions.length === 1 ? "" : "s"} ready
          </span>
        </div>
      </div>
    </WorkspaceShell>
  );
}
