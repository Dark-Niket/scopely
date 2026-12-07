/**
 * Privacy-conscious, zero-PII product instrumentation.
 *
 * Records structural product usage events in a bounded sessionStorage ring
 * buffer without ever storing project descriptions, brief content, or
 * personal information, and without making external network calls.
 */

export type TelemetryEventName =
  | "project_created"
  | "analysis_started"
  | "analysis_completed"
  | "analysis_failed"
  | "analysis_abandoned"
  | "brief_edited"
  | "brief_saved"
  | "brief_copied"
  | "questions_copied"
  | "project_deleted";

export type TelemetryPrimitive = string | number | boolean;

export interface TelemetryEvent {
  name: TelemetryEventName;
  timestamp: string;
  meta?: Record<string, TelemetryPrimitive>;
}

const TELEMETRY_STORAGE_KEY = "scopely-telemetry-v1";
const MAX_EVENTS = 50;

const BLOCKED_KEYS = new Set([
  "request",
  "text",
  "brief",
  "title",
  "statement",
  "quote",
  "email",
  "name",
  "answer",
  "clientAnswer",
]);

function sanitizeMeta(
  meta?: Record<string, TelemetryPrimitive>,
): Record<string, TelemetryPrimitive> | undefined {
  if (!meta) return undefined;
  const clean: Record<string, TelemetryPrimitive> = {};
  for (const [key, value] of Object.entries(meta)) {
    if (BLOCKED_KEYS.has(key)) continue;
    if (
      typeof value === "number" ||
      typeof value === "boolean" ||
      (typeof value === "string" && value.length <= 48)
    ) {
      clean[key] = value;
    }
  }
  return Object.keys(clean).length > 0 ? clean : undefined;
}

export function trackEvent(
  name: TelemetryEventName,
  meta?: Record<string, TelemetryPrimitive>,
): void {
  if (typeof window === "undefined") return;
  try {
    const existing = getRecordedEvents();
    const entry: TelemetryEvent = {
      name,
      timestamp: new Date().toISOString(),
      ...(meta ? { meta: sanitizeMeta(meta) } : {}),
    };
    const next = [...existing, entry].slice(-MAX_EVENTS);
    window.sessionStorage.setItem(TELEMETRY_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

export function getRecordedEvents(): TelemetryEvent[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.sessionStorage.getItem(TELEMETRY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as TelemetryEvent[]) : [];
  } catch {
    return [];
  }
}

export function clearRecordedEvents(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(TELEMETRY_STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }
}
