import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  HelpCircle,
  MessagesSquare,
  Quote,
} from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { buttonStyles } from "@/components/ui/button";

const features = [
  {
    title: "Understand what's confirmed",
    description:
      "Extract explicit deliverables and pair each requirement with its exact supporting quotation from the original message.",
    icon: CheckCircle2,
    tone: "bg-success-container text-on-success-container",
  },
  {
    title: "Identify what's missing",
    description:
      'Surface subjective buzzwords like "modern" or "ASAP" alongside missing budget, timeline, and ownership details marked To be confirmed.',
    icon: HelpCircle,
    tone: "bg-warning-container text-on-warning-container",
  },
  {
    title: "Ask the right questions",
    description:
      "Generate prioritised, client-ready clarification questions tied directly to each gap so you can align scope before quoting.",
    icon: MessagesSquare,
    tone: "bg-primary-container text-on-primary-container",
  },
];

const steps = [
  {
    step: "Step 1",
    title: "Paste the raw request",
    description:
      "Drop in an email, Slack message, or discovery call note to extract confirmed facts and scope gaps.",
  },
  {
    step: "Step 2",
    title: "Review confirmed vs. unclear",
    description:
      "Inspect confirmed requirements, ambiguous phrases, and missing fields with source quotes side by side.",
  },
  {
    step: "Step 3",
    title: "Edit brief & send questions",
    description:
      "Refine the structured project brief, check off deliverables, and copy prioritised client questions in one click.",
  },
];

const previewFindings = [
  {
    label: "Confirmed",
    tone: "bg-success-container text-on-success-container",
    dot: "bg-success",
    statement: "Menu should be displayed",
    detail: '"see our menu"',
  },
  {
    label: "Unclear",
    tone: "bg-warning-container text-on-warning-container",
    dot: "bg-warning",
    statement: '"As soon as possible"',
    detail: "No specific launch deadline",
  },
  {
    label: "To be confirmed",
    tone: "bg-error-container text-on-error-container",
    dot: "bg-error",
    statement: "Hosting & domain owner",
    detail: "Not specified in request",
  },
];

export function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-border bg-surface">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-gutter-md px-gutter-md lg:px-gutter-xl">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded bg-primary text-on-primary">
              <BrandMark size={18} />
            </span>
            <span className="font-headline text-headline-sm text-navy">
              Scopely
            </span>
          </Link>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-gutter-xl md:flex"
          >
            <a
              href="#features"
              className="font-label text-label-lg text-secondary-text transition-colors hover:text-navy"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="font-label text-label-lg text-secondary-text transition-colors hover:text-navy"
            >
              How It Works
            </a>
            <a
              href="#about"
              className="font-label text-label-lg text-secondary-text transition-colors hover:text-navy"
            >
              About
            </a>
          </nav>

          <div className="flex items-center gap-gutter-sm">
            <Link
              href="/recent"
              className={buttonStyles({ variant: "tertiary", size: "sm" })}
            >
              Recent Activity
            </Link>
            <Link href="/dashboard" className={buttonStyles({ size: "md" })}>
              Open Workspace
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-gutter-md pb-gutter-xl pt-section lg:px-gutter-xl">
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-gutter-lg text-center">
            <h1 className="font-display text-display-lg-mobile text-navy text-balance md:text-display-lg">
              Stop guessing. Start scoping.
            </h1>
            <p className="max-w-prose font-body text-body-lg text-secondary-text text-pretty">
              Turn vague project requests into clear, actionable project briefs.
              Scopely separates confirmed facts from assumptions, flags missing
              details, and drafts the exact questions your client needs to
              answer.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-gutter-md pt-2">
              <Link
                href="/dashboard"
                className={buttonStyles({ size: "lg", className: "px-5 py-3" })}
              >
                <BarChart3 className="h-[18px] w-[18px]" aria-hidden="true" />
                Analyse a Request
              </Link>
              <a
                href="#how-it-works"
                className={buttonStyles({
                  variant: "secondary",
                  size: "lg",
                  className: "px-5 py-3",
                })}
              >
                See How It Works
              </a>
            </div>
          </div>

          <div className="mt-section overflow-hidden rounded-lg border border-border bg-surface shadow-sm">
            <div className="flex items-center justify-between gap-2 border-b border-border bg-surface-subtle px-gutter-md py-3">
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full bg-border-strong"
                  aria-hidden="true"
                />
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full bg-border-strong"
                  aria-hidden="true"
                />
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full bg-border-strong"
                  aria-hidden="true"
                />
                <span className="ml-2 truncate font-mono text-mono-sm text-on-surface-subtle">
                  scopely.app/analysis/coffee-shop-website
                </span>
              </div>
              <span
                role="status"
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-success-container px-2.5 py-0.5 font-label text-label-md text-on-success-container"
              >
                <span
                  className="h-1.5 w-1.5 rounded-full bg-success"
                  aria-hidden="true"
                />
                Analysis Complete
              </span>
            </div>

            <div className="grid grid-cols-1 gap-gutter-lg p-gutter-lg lg:grid-cols-12">
              <div className="flex flex-col gap-gutter-sm rounded-md border border-border bg-background p-gutter-md lg:col-span-4">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-secondary-text">
                    Original Client Request
                  </span>
                  <Quote
                    className="h-4 w-4 text-secondary-text"
                    aria-hidden="true"
                  />
                </div>
                <p className="font-body text-body-md text-navy text-pretty">
                  &quot;Build a modern website for my coffee shop. It should
                  look premium, work on mobile, and be ready as soon as
                  possible. I want customers to be able to see our menu and
                  contact us.&quot;
                </p>
                <div className="mt-auto flex items-center justify-between border-t border-border pt-3">
                  <span className="font-label text-label-md text-secondary-text">
                    Detected Project
                  </span>
                  <span className="font-label text-label-md text-navy">
                    Coffee Shop Website
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-gutter-md lg:col-span-8">
                <div className="grid grid-cols-2 gap-gutter-sm sm:grid-cols-4">
                  {[
                    ["Confirmed", "5", "text-on-success-container"],
                    ["Unclear", "3", "text-on-warning-container"],
                    ["Missing", "6", "text-error"],
                    ["Questions", "6", "text-navy"],
                  ].map(([label, value, tone]) => (
                    <div
                      key={label}
                      className="rounded-md border border-border bg-background p-3"
                    >
                      <span className="font-label text-label-md text-secondary-text">
                        {label}
                      </span>
                      <p
                        className={`mt-1 font-headline text-headline-md tabular-nums ${tone}`}
                      >
                        {value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-gutter-sm md:grid-cols-3">
                  {previewFindings.map((item) => (
                    <div
                      key={item.statement}
                      className="flex flex-col gap-2 rounded-md border border-border p-3"
                    >
                      <span
                        className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2 py-0.5 font-label text-label-md ${item.tone}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${item.dot}`}
                          aria-hidden="true"
                        />
                        {item.label}
                      </span>
                      <p className="font-label text-label-lg text-navy">
                        {item.statement}
                      </p>
                      <p className="font-body text-body-sm text-secondary-text">
                        {item.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          id="features"
          className="border-y border-border bg-surface py-section"
        >
          <div className="mx-auto max-w-6xl px-gutter-md lg:px-gutter-xl">
            <div className="mb-gutter-xl max-w-2xl">
              <h2 className="mb-2 font-headline text-headline-lg text-navy">
                Built for decision support, not guesswork
              </h2>
              <p className="font-body text-body-md text-secondary-text text-pretty">
                Every requirement is traced back to the client&apos;s own words
                so you stay in control of what is agreed and what still needs
                confirmation.
              </p>
            </div>

            <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-3">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <article
                    key={feature.title}
                    className="flex h-full flex-col gap-gutter-sm rounded-md border border-border bg-background p-gutter-lg"
                  >
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded ${feature.tone}`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-1 font-title text-title-md text-navy">
                      {feature.title}
                    </h3>
                    <p className="font-body text-body-md text-secondary-text text-pretty">
                      {feature.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section
          id="how-it-works"
          className="mx-auto max-w-6xl px-gutter-md py-section lg:px-gutter-xl"
        >
          <div className="mb-gutter-xl max-w-2xl">
            <h2 className="mb-2 font-headline text-headline-lg text-navy">
              How It Works
            </h2>
            <p className="font-body text-body-md text-secondary-text">
              Three structured steps from an informal client email to a
              reviewable project brief.
            </p>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-3">
            {steps.map((step) => (
              <div
                key={step.step}
                className="flex h-full flex-col gap-gutter-sm rounded-md border border-border bg-surface p-gutter-lg"
              >
                <span className="font-label text-label-md text-primary">
                  {step.step}
                </span>
                <h3 className="font-title text-title-md text-navy">
                  {step.title}
                </h3>
                <p className="font-body text-body-md text-secondary-text text-pretty">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section id="about" className="mx-auto max-w-6xl px-gutter-md pb-section lg:px-gutter-xl">
          <div className="flex flex-col items-start justify-between gap-gutter-lg rounded-lg bg-navy p-gutter-xl text-on-secondary md:flex-row md:items-center">
            <div className="flex max-w-xl flex-col gap-2">
              <h2 className="font-headline text-headline-md text-on-secondary">
                Ready to clarify your next client request?
              </h2>
              <p className="font-body text-body-md text-border">
                Start with a blank request or test Scopely with our sample coffee
                shop brief in seconds.
              </p>
            </div>
            <Link
              href="/dashboard"
              className="inline-flex shrink-0 items-center justify-center gap-gutter-sm rounded bg-surface px-5 py-3 font-label text-label-lg text-navy transition-colors hover:bg-surface-subtle"
            >
              Analyse a Request
              <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-surface py-gutter-lg">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-gutter-md px-gutter-md sm:flex-row lg:px-gutter-xl">
          <div className="flex items-center gap-2">
            <span className="font-label text-label-lg text-navy">Scopely</span>
            <span className="font-body text-body-sm text-secondary-text">
              AI-Powered Project Scope Clarification
            </span>
          </div>
          <div className="flex items-center gap-gutter-lg">
            <a
              href="#features"
              className="font-body text-body-sm text-secondary-text hover:text-navy"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="font-body text-body-sm text-secondary-text hover:text-navy"
            >
              How It Works
            </a>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1 font-body text-body-sm text-secondary-text hover:text-navy"
            >
              Workspace
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
