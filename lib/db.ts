import { Pool, types, type QueryResultRow } from "pg";

// Return int8/bigserial ids as JS numbers instead of strings.
types.setTypeParser(20, (value) => Number.parseInt(value, 10));

/**
 * PostgreSQL connection pool.
 * Works with a local PostgreSQL, a self-hosted server, or Supabase
 * (set DATABASE_URL to the connection string / pooler URL).
 */
const globalForDb = globalThis as unknown as { dbPool?: Pool };

export const pool =
  globalForDb.dbPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10,
    idleTimeoutMillis: 30_000,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.dbPool = pool;
}

/** Run a parameterised query and return the rows. */
export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = []
): Promise<T[]> {
  const result = await pool.query<T>(text, params as never[]);
  return result.rows;
}

/** Run a parameterised query and return the first row (or null). */
export async function queryOne<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = []
): Promise<T | null> {
  const rows = await query<T>(text, params);
  return rows[0] ?? null;
}
