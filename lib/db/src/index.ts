import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema";

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

// DB_POOL_MAX can be lowered to 1–5 in serverless environments (e.g. Vercel)
// to avoid exhausting the database connection limit.
const maxConnections = process.env.DB_POOL_MAX
  ? Number(process.env.DB_POOL_MAX)
  : 10;

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: maxConnections,
});

export const db = drizzle(pool, { schema });

export * from "./schema";
