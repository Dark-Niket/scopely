"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  CheckSquare,
  FileCheck2,
  FileText,
  History,
  LayoutTemplate,
  Lock,
  Menu,
  MessageSquare,
  PlusCircle,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { cn } from "@/lib/utils";
import { useCurrentAnalysis } from "@/store/hooks";
import { countsForAnalysis } from "@/lib/selectors";
import { isMockModeEnabled } from "@/services/analysis";

interface NavItem {
  href: string;
  label: string;
  icon: typeof PlusCircle;
  match: (pathname: string) => boolean;
}

const primaryNav: NavItem[] = [
  {
    href: "/dashboard",
    label: "New Analysis",
    icon: PlusCircle,
    match: (pathname) => pathname === "/dashboard",
  },
  {
    href: "/recent",
    label: "Recent Activity",
    icon: History,
    match: (pathname) => pathname === "/recent",
  },
];

const projectNav: NavItem[] = [
  {
    href: "/analysis/results",
    label: "Analysis Results",
    icon: FileCheck2,
    match: (pathname) => pathname.startsWith("/analysis"),
  },
  {
    href: "/brief",
    label: "Project Brief",
    icon: FileText,
    match: (pathname) => pathname === "/brief",
  },
  {
    href: "/deliverables",
    label: "Deliverables",
    icon: CheckSquare,
    match: (pathname) => pathname === "/deliverables",
  },
  {
    href: "/questions",
    label: "Questions",
    icon: MessageSquare,
    match: (pathname) => pathname === "/questions",
  },
];

function navClass(active: boolean): string {
  return cn(
    "flex items-center gap-2.5 rounded px-3 py-2 font-label text-label-lg transition-colors duration-state-change",
    active
      ? "bg-primary-container text-on-primary-container"
      : "text-secondary-text hover:bg-surface-subtle hover:text-navy",
  );
}

function SidebarBody({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const analysis = useCurrentAnalysis();
  const counts = analysis ? countsForAnalysis(analysis) : null;

  return (
    <div className="flex h-full flex-col justify-between gap-gutter-lg p-gutter-md">
      <div className="flex flex-col gap-gutter-lg">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            onClick={onNavigate}
            className="inline-flex items-center gap-2.5 rounded px-2 py-1"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded bg-primary text-on-primary">
              <BrandMark size={16} />
            </span>
            <span className="font-headline text-headline-sm text-navy">
              Scopely
            </span>
          </Link>
          {onNavigate ? (
            <button
              type="button"
              onClick={onNavigate}
              aria-label="Close navigation"
              className="rounded p-1.5 text-secondary-text hover:bg-surface-subtle hover:text-navy"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <nav aria-label="Workspace navigation" className="flex flex-col gap-1">
          {primaryNav.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={item.match(pathname) ? "page" : undefined}
                className={navClass(item.match(pathname))}
              >
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
          <div
            aria-disabled="true"
            title="Templates are not available in this prototype"
            className="flex cursor-not-allowed items-center justify-between gap-2 rounded px-3 py-2 text-secondary-text"
          >
            <span className="flex items-center gap-2.5">
              <LayoutTemplate
                className="h-[18px] w-[18px]"
                aria-hidden="true"
              />
              <span className="font-label text-label-lg">Templates</span>
            </span>
            <span className="rounded border border-border bg-surface-subtle px-1.5 py-0.5 font-label text-label-md text-on-surface-subtle">
              Soon
            </span>
          </div>
        </nav>

        {analysis && counts ? (
          <div className="flex flex-col gap-1 border-t border-border pt-gutter-md">
            <span className="mb-1 px-2 font-label text-label-md text-secondary-text">
              Current project
            </span>
            <div className="px-2 pb-1">
              <p className="truncate font-label text-label-md text-navy">
                {analysis.projectTitle}
              </p>
              <p className="font-body text-body-sm text-secondary-text">
                {counts.confirmed} confirmed · {counts.missing} missing
              </p>
            </div>
            {projectNav.map((item) => {
              const Icon = item.icon;
              const active = item.match(pathname);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={navClass(active)}
                >
                  <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="rounded-md border border-border bg-background p-gutter-md">
            <p className="font-label text-label-lg text-navy">No analysis yet</p>
            <p className="mt-1 font-body text-body-sm text-secondary-text">
              Paste a client request to create your first brief.
            </p>
            <Link
              href="/dashboard"
              onClick={onNavigate}
              className="mt-3 inline-flex items-center gap-1 font-label text-label-md text-primary hover:text-on-primary-container"
            >
              Start a new analysis
            </Link>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2 border-t border-border pt-gutter-md">
        <div className="flex items-center gap-2 px-2 text-secondary-text">
          <Lock className="h-4 w-4" aria-hidden="true" />
          <span className="font-body text-body-sm">
            {isMockModeEnabled() ? "Local session only" : "Workspace session"}
          </span>
        </div>
        <p className="px-2 font-body text-body-sm text-secondary-text">
          {isMockModeEnabled()
            ? "Saved in this browser. No account, no server."
            : "Synced with your browser session. No account required."}
        </p>
      </div>
    </div>
  );
}

export function WorkspaceShell({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const pathname = usePathname();
  const [navOpen, setNavOpen] = useState(false);

  useEffect(() => {
    setNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!navOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setNavOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [navOpen]);

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-surface focus:px-4 focus:py-2 focus:font-label focus:text-label-lg focus:text-navy focus:shadow-lg"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-surface px-gutter-md lg:hidden">
        <Link href="/" className="inline-flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded bg-primary text-on-primary">
            <BrandMark size={15} />
          </span>
          <span className="font-title text-title-md text-navy">Scopely</span>
        </Link>
        <button
          type="button"
          aria-label="Open navigation"
          aria-expanded={navOpen}
          aria-controls="mobile-workspace-nav"
          onClick={() => setNavOpen(true)}
          className="rounded p-2 text-navy hover:bg-surface-subtle"
        >
          <Menu className="h-[22px] w-[22px]" aria-hidden="true" />
        </button>
      </header>

      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 border-r border-border bg-surface lg:flex lg:flex-col">
        <SidebarBody />
      </aside>

      {navOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation overlay"
            onClick={() => setNavOpen(false)}
            className="absolute inset-0 bg-navy/40"
          />
          <aside
            id="mobile-workspace-nav"
            aria-label="Workspace navigation drawer"
            className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col overflow-y-auto border-r border-border bg-surface shadow-xl animate-panel-in"
          >
            <SidebarBody onNavigate={() => setNavOpen(false)} />
          </aside>
        </div>
      ) : null}

      <main
        id="main-content"
        className={cn("min-w-0 flex-1", className)}
      >
        {children}
      </main>
    </div>
  );
}
