"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { CheckCircle2, AlertTriangle, X } from "lucide-react";
import { cn } from "@/lib/utils";

type ToastTone = "success" | "error";

interface ToastState {
  id: number;
  message: string;
  tone: ToastTone;
}

interface ToastContextValue {
  showToast: (message: string, tone?: ToastTone) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const counter = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismiss = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    setToast(null);
  }, []);

  const showToast = useCallback(
    (message: string, tone: ToastTone = "success") => {
      counter.current += 1;
      setToast({ id: counter.current, message, tone });
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setToast(null), 2800);
    },
    [],
  );

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4 sm:inset-x-auto sm:right-6 sm:justify-end"
      >
        {toast ? (
          <div
            key={toast.id}
            role="status"
            className={cn(
              "pointer-events-auto flex w-full max-w-sm items-center gap-2.5 rounded-md px-4 py-3 text-on-secondary shadow-lg animate-toast-in",
              toast.tone === "error" ? "bg-error" : "bg-navy",
            )}
          >
            {toast.tone === "error" ? (
              <AlertTriangle
                className="h-[18px] w-[18px] shrink-0"
                aria-hidden="true"
              />
            ) : (
              <CheckCircle2
                className="h-[18px] w-[18px] shrink-0 text-success"
                aria-hidden="true"
              />
            )}
            <span className="flex-1 font-label text-label-lg">
              {toast.message}
            </span>
            <button
              type="button"
              onClick={dismiss}
              aria-label="Dismiss notification"
              className="rounded p-0.5 text-on-secondary/70 hover:text-on-secondary focus-visible:ring-offset-navy"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used inside ToastProvider");
  }
  return context;
}
