"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button, buttonStyles } from "@/components/ui/button";
import Link from "next/link";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Surfaces the digest in the console for local debugging only.
    console.error("Scopely workspace error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-gutter-lg bg-background p-gutter-md">
      <div className="flex max-w-md flex-col items-center gap-gutter-md text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-error-container text-error">
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-1.5">
          <h1 className="font-headline text-headline-lg text-navy">
            Something went wrong
          </h1>
          <p className="font-body text-body-md text-secondary-text">
            This screen hit an unexpected error. Your saved analyses are still
            stored in this browser.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
          <Button onClick={reset} size="lg">
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Try again
          </Button>
          <Link
            href="/dashboard"
            className={buttonStyles({ variant: "secondary", size: "lg" })}
          >
            Back to workspace
          </Link>
        </div>
      </div>
    </div>
  );
}
