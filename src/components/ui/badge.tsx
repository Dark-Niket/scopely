import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type BadgeTone = "success" | "warning" | "error" | "neutral" | "primary";

const tones: Record<BadgeTone, string> = {
  success: "bg-success-container text-on-success-container",
  warning: "bg-warning-container text-on-warning-container",
  error: "bg-error-container text-on-error-container",
  neutral: "bg-surface-subtle text-on-surface-subtle",
  primary: "bg-primary-container text-on-primary-container",
};

const dotTones: Record<BadgeTone, string> = {
  success: "bg-success",
  warning: "bg-warning",
  error: "bg-error",
  neutral: "bg-secondary-text",
  primary: "bg-brand-blue",
};

export function Badge({
  tone = "neutral",
  dot = false,
  children,
  className,
  id,
}: {
  tone?: BadgeTone;
  dot?: boolean;
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <span
      id={id}
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 font-label text-label-md",
        tones[tone],
        className,
      )}
    >
      {dot ? (
        <span
          className={cn("h-1.5 w-1.5 rounded-full", dotTones[tone])}
          aria-hidden="true"
        />
      ) : null}
      {children}
    </span>
  );
}

export function toneForLabel(label: string): BadgeTone {
  if (/^missing/i.test(label)) return "error";
  if (/^unclear/i.test(label)) return "warning";
  if (/^confirmed/i.test(label)) return "success";
  return "neutral";
}
