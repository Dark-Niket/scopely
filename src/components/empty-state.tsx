import Link from "next/link";
import type { ReactNode } from "react";
import { buttonStyles } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  actionHref,
  children,
  className,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mx-auto flex max-w-xl flex-col items-center gap-gutter-md rounded-lg border border-border bg-surface p-gutter-xl text-center shadow-sm",
        className,
      )}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-container text-primary">
        {icon}
      </div>
      <div className="flex flex-col gap-1.5">
        <h1 className="font-headline text-headline-md text-navy">{title}</h1>
        <p className="font-body text-body-md text-secondary-text">
          {description}
        </p>
      </div>
      {actionHref && actionLabel ? (
        <Link href={actionHref} className={buttonStyles({ size: "lg" })}>
          {actionLabel}
        </Link>
      ) : null}
      {children}
    </div>
  );
}

export function WorkspaceSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-live="polite"
      className="mx-auto flex w-full max-w-4xl flex-col gap-gutter-lg px-gutter-md py-gutter-lg lg:px-gutter-xl lg:py-gutter-xl"
    >
      <span className="sr-only">Loading your workspace…</span>
      <div className="h-8 w-64 animate-pulse rounded bg-surface-subtle" />
      <div className="h-4 w-96 max-w-full animate-pulse rounded bg-surface-subtle" />
      <div className="grid grid-cols-2 gap-gutter-md lg:grid-cols-4">
        {[0, 1, 2, 3].map((index) => (
          <div
            key={index}
            className="h-24 animate-pulse rounded-md border border-border bg-surface"
          />
        ))}
      </div>
      <div className="h-72 animate-pulse rounded-md border border-border bg-surface" />
    </div>
  );
}
