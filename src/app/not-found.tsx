import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { BrandMark } from "@/components/brand-mark";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-gutter-lg bg-background p-gutter-md">
      <Link href="/" className="inline-flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded bg-primary text-on-primary">
          <BrandMark size={17} />
        </span>
        <span className="font-headline text-headline-sm text-navy">Scopely</span>
      </Link>

      <div className="flex max-w-md flex-col items-center gap-gutter-md text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-container text-primary">
          <FileQuestion className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-1.5">
          <h1 className="font-headline text-headline-lg text-navy">
            Page not found
          </h1>
          <p className="font-body text-body-md text-secondary-text">
            The page you&apos;re looking for doesn&apos;t exist. Your saved
            analyses are still available in this browser.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
          <Link href="/dashboard" className={buttonStyles({ size: "lg" })}>
            Go to workspace
          </Link>
          <Link
            href="/"
            className={buttonStyles({ variant: "secondary", size: "lg" })}
          >
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
