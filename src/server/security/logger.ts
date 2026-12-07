import "server-only";

type LogLevel = "info" | "warn" | "error";

interface LogPayload {
  level: LogLevel;
  event: string;
  requestId?: string;
  route?: string;
  status?: number;
  durationMs?: number;
  errorCode?: string;
  meta?: Record<string, string | number | boolean | null>;
}

/**
 * Structured server logger.
 * Never log raw project request bodies, API keys, cookies, or DB credentials.
 */
export function logEvent(payload: LogPayload): void {
  const entry = {
    timestamp: new Date().toISOString(),
    ...payload,
  };
  const line = JSON.stringify(entry);
  if (payload.level === "error") {
    console.error(line);
  } else if (payload.level === "warn") {
    console.warn(line);
  } else {
    console.info(line);
  }
}
