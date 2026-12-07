import "server-only";

export interface ServerEnv {
  aiProvider: "anthropic" | "mock";
  anthropicApiKey: string | null;
  anthropicModel: string;
  databaseUrl: string | null;
  sessionSecret: string | null;
}

export function getServerEnv(): ServerEnv {
  const rawProvider = process.env.AI_PROVIDER?.trim().toLowerCase();
  const aiProvider = rawProvider === "mock" ? "mock" : "anthropic";

  return {
    aiProvider,
    anthropicApiKey: process.env.ANTHROPIC_API_KEY?.trim() || null,
    anthropicModel:
      process.env.ANTHROPIC_MODEL?.trim() || "claude-3-5-haiku-latest",
    databaseUrl: process.env.DATABASE_URL?.trim() || null,
    sessionSecret: process.env.SESSION_SECRET?.trim() || null,
  };
}
