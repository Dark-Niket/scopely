import { NextResponse } from "next/server";
import { getServerEnv } from "@/server/config/env";

export const dynamic = "force-dynamic";

export async function GET(): Promise<NextResponse> {
  const env = getServerEnv();
  const aiConfigured =
    env.aiProvider === "mock" || Boolean(env.anthropicApiKey);
  const databaseConfigured = Boolean(env.databaseUrl);

  return NextResponse.json({
    data: {
      status: aiConfigured && databaseConfigured ? "ok" : "degraded",
      aiProvider: env.aiProvider,
      aiConfigured,
      databaseConfigured,
      timestamp: new Date().toISOString(),
    },
  });
}
