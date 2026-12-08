import { NextResponse } from "next/server";
import { getServerEnv } from "@/server/config/env";

export const dynamic = "force-dynamic";

export async function GET(): Promise<NextResponse> {
  const env = getServerEnv();
  const aiConfigured =
    env.aiProvider === "mock" ||
    (env.aiProvider === "openrouter" && Boolean(env.openrouterApiKey)) ||
    (env.aiProvider === "groq" && Boolean(env.groqApiKey)) ||
    (env.aiProvider === "gemini" && Boolean(env.geminiApiKey)) ||
    (env.aiProvider === "anthropic" && Boolean(env.anthropicApiKey));
  const databaseConfigured = Boolean(env.databaseUrl);

  return NextResponse.json({
    data: {
      status: aiConfigured && databaseConfigured ? "ok" : "degraded",
      aiProvider: env.aiProvider,
      aiConfigured,
      databaseConfigured,
      sessionSecretConfigured: Boolean(env.sessionSecret),
      timestamp: new Date().toISOString(),
    },
  });
}
