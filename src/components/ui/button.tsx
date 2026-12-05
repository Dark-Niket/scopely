import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "tertiary" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-on-primary shadow-sm hover:bg-on-primary-container disabled:hover:bg-primary",
  secondary:
    "bg-surface text-navy border border-border shadow-sm hover:bg-surface-subtle hover:border-border-strong disabled:hover:bg-surface",
  tertiary:
    "text-secondary-text hover:bg-surface-subtle hover:text-navy disabled:hover:bg-transparent",
  danger:
    "bg-error text-white shadow-sm hover:bg-on-error-container disabled:hover:bg-error",
};

const sizes: Record<ButtonSize, string> = {
  sm: "gap-1.5 px-3 py-1.5 text-label-md",
  md: "gap-2 px-3.5 py-2 text-label-lg",
  lg: "gap-2 px-5 py-3 text-label-lg",
};

export function buttonStyles({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}) {
  return cn(
    "inline-flex items-center justify-center rounded font-label transition-colors duration-state-change",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2",
    "disabled:cursor-not-allowed disabled:opacity-60",
    variants[variant],
    sizes[size],
    className,
  );
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonStyles({ variant, size, className })}
      {...props}
    />
  );
}
