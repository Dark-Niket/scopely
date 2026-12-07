import "server-only";

import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { getServerEnv } from "@/server/config/env";
import * as schema from "./schema";

export type ScopelyDb = NodePgDatabase<typeof schema>;

let pool: Pool | null = null;
let dbInstance: ScopelyDb | null = null;

export function isDatabaseConfigured(): boolean {
  return getServerEnv().databaseUrl !== null;
}

export function getDb(): ScopelyDb | null {
  const { databaseUrl } = getServerEnv();
  if (!databaseUrl) return null;

  if (!dbInstance) {
    const needsSsl =
      databaseUrl.includes("supabase.co") ||
      databaseUrl.includes("supabase.com") ||
      databaseUrl.includes("sslmode=require") ||
      process.env.NODE_ENV === "production";
    pool = new Pool({
      connectionString: databaseUrl,
      max: 10,
      idleTimeoutMillis: 30_000,
      ...(needsSsl ? { ssl: { rejectUnauthorized: false } } : {}),
    });
    dbInstance = drizzle(pool, { schema });
  }

  return dbInstance;
}
