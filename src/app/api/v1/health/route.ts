import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { getServerEnv } from "@/server/config/env";
import { getDb } from "@/server/db";

export const dynamic = "force-dynamic";

export async function GET(req: Request): Promise<NextResponse> {
  const env = getServerEnv();
  const aiConfigured =
    env.aiProvider === "mock" ||
    (env.aiProvider === "openrouter" && Boolean(env.openrouterApiKey)) ||
    (env.aiProvider === "groq" && Boolean(env.groqApiKey)) ||
    (env.aiProvider === "gemini" && Boolean(env.geminiApiKey)) ||
    (env.aiProvider === "anthropic" && Boolean(env.anthropicApiKey));
  const databaseConfigured = Boolean(env.databaseUrl);

  const probeDb =
    new URL(req.url).searchParams.get("probe") === "db" && databaseConfigured;

  let databaseReachable: boolean | undefined;
  if (probeDb) {
    try {
      const db = getDb();
      if (db) {
        await db.execute(sql`SELECT 1`);
        databaseReachable = true;
      } else {
        databaseReachable = false;
      }
    } catch {
      databaseReachable = false;
    }
  }

  const ok =
    aiConfigured &&
    databaseConfigured &&
    (databaseReachable === undefined || databaseReachable);

  return NextResponse.json({
    data: {
      status: ok ? "ok" : "degraded",
      aiProvider: env.aiProvider,
      aiConfigured,
      databaseConfigured,
      ...(databaseReachable !== undefined ? { databaseReachable } : {}),
      timestamp: new Date().toISOString(),
    },
  });
}
