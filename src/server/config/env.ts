import "server-only";

export type AIProviderType =
  | "openrouter"
  | "groq"
  | "gemini"
  | "anthropic"
  | "mock";

export interface ServerEnv {
  aiProvider: AIProviderType;
  anthropicApiKey: string | null;
  anthropicModel: string;
  openrouterApiKey: string | null;
  openrouterModel: string;
  openrouterFreeOnly: boolean;
  geminiApiKey: string | null;
  geminiModel: string;
  groqApiKey: string | null;
  groqModel: string;
  databaseUrl: string | null;
  sessionSecret: string | null;
}

function parseProvider(raw: string | undefined): AIProviderType {
  switch (raw?.trim().toLowerCase()) {
    case "openrouter":
      return "openrouter";
    case "groq":
      return "groq";
    case "gemini":
      return "gemini";
    case "anthropic":
      return "anthropic";
    case "mock":
      return "mock";
    default:
      if (process.env.OPENROUTER_API_KEY?.trim()) return "openrouter";
      if (process.env.GROQ_API_KEY?.trim()) return "groq";
      if (process.env.GEMINI_API_KEY?.trim()) return "gemini";
      return "anthropic";
  }
}

export function getServerEnv(): ServerEnv {
  return {
    aiProvider: parseProvider(process.env.AI_PROVIDER),
    anthropicApiKey: process.env.ANTHROPIC_API_KEY?.trim() || null,
    anthropicModel:
      process.env.ANTHROPIC_MODEL?.trim() || "claude-3-5-haiku-latest",
    openrouterApiKey: process.env.OPENROUTER_API_KEY?.trim() || null,
    openrouterModel:
      process.env.OPENROUTER_MODEL?.trim() ||
      "meta-llama/llama-3.3-70b-instruct:free",
    openrouterFreeOnly:
      process.env.OPENROUTER_FREE_ONLY?.trim().toLowerCase() !== "false",
    geminiApiKey:
      process.env.GEMINI_API_KEY?.trim() ||
      process.env.GOOGLE_API_KEY?.trim() ||
      null,
    geminiModel: process.env.GEMINI_MODEL?.trim() || "gemini-2.0-flash",
    groqApiKey: process.env.GROQ_API_KEY?.trim() || null,
    groqModel: process.env.GROQ_MODEL?.trim() || "llama-3.3-70b-versatile",
    databaseUrl: process.env.DATABASE_URL?.trim() || null,
    sessionSecret: process.env.SESSION_SECRET?.trim() || null,
  };
}
