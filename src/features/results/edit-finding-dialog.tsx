"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Finding } from "@/types/analysis";

export function EditFindingDialog({
  finding,
  onClose,
  onSave,
}: {
  finding: Finding;
  onClose: () => void;
  onSave: (statement: string) => void;
}) {
  const [value, setValue] = useState(finding.statement);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const restoreFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    restoreFocus.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    document.body.style.overflow = "hidden";
    const frame = requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const focusables = dialogRef.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), a[href], textarea:not([disabled])',
      );
      if (!focusables || focusables.length === 0) return;
      const first = focusables[0]!;
      const last = focusables[focusables.length - 1]!;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
      restoreFocus.current?.focus();
    };
  }, [onClose]);

  function submit() {
    const next = value.trim();
    if (!next) {
      setError("A requirement statement cannot be empty.");
      inputRef.current?.focus();
      return;
    }
    onSave(next);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy/40 p-gutter-md"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-finding-title"
        className="flex w-full max-w-md animate-panel-in flex-col gap-gutter-md rounded-lg border border-border bg-surface p-gutter-lg shadow-lg"
      >
        <div className="flex items-center justify-between">
          <h2
            id="edit-finding-title"
            className="font-headline text-headline-sm text-navy"
          >
            Edit Finding
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded p-1 text-secondary-text hover:text-navy"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
          className="flex flex-col gap-gutter-md"
        >
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-navy">
              Requirement Statement
            </span>
            <input
              ref={inputRef}
              type="text"
              value={value}
              onChange={(event) => {
                setValue(event.target.value);
                if (error) setError(null);
              }}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "edit-finding-error" : undefined}
              className="w-full rounded border border-border bg-surface px-3 py-2 text-body-md text-navy focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/20"
            />
          </label>

          {error ? (
            <p
              id="edit-finding-error"
              role="alert"
              className="font-body text-body-sm text-error"
            >
              {error}
            </p>
          ) : null}

          <p className="font-body text-body-sm text-secondary-text">
            Only the statement changes. The original quotation stays exactly as
            the client wrote it.
          </p>

          <div className="flex items-center justify-end gap-gutter-sm pt-2">
            <Button variant="tertiary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Save Update</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
