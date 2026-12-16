/* Postgres access. The site must keep working without a database, so callers check isDatabaseConfigured first. */
import "server-only";
import { Pool, type PoolClient, type QueryResultRow } from "pg";

/* Vercel puts a prefix before the name when the database is connected with one: the live project uses LVMR_. */
const connectionString =
  process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.LVMR_DATABASE_URL || process.env.LVMR_POSTGRES_URL;

export const isDatabaseConfigured = Boolean(connectionString);

const SCHEMA = `
SELECT pg_advisory_xact_lock(4815162342);

CREATE TABLE IF NOT EXISTS quote_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'quoted', 'won', 'lost')),
  name text NOT NULL,
  company text NOT NULL DEFAULT '',
  phone text NOT NULL,
  email text NOT NULL,
  location text NOT NULL DEFAULT '',
  service text NOT NULL DEFAULT '',
  exact_service text NOT NULL DEFAULT '',
  place text NOT NULL DEFAULT '',
  surface text NOT NULL DEFAULT '',
  rhythm text NOT NULL DEFAULT '',
  message text NOT NULL DEFAULT '',
  source text NOT NULL DEFAULT '',
  notes text NOT NULL DEFAULT '',
  email_status text NOT NULL DEFAULT 'pending' CHECK (email_status IN ('pending', 'sent', 'failed', 'off'))
);
CREATE INDEX IF NOT EXISTS quote_requests_created_at ON quote_requests (created_at DESC);

CREATE TABLE IF NOT EXISTS quote_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid NOT NULL REFERENCES quote_requests (id) ON DELETE CASCADE,
  filename text NOT NULL,
  mime text NOT NULL,
  size integer NOT NULL,
  data bytea NOT NULL
);
CREATE INDEX IF NOT EXISTS quote_files_request ON quote_files (request_id);

CREATE TABLE IF NOT EXISTS media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  mime text NOT NULL,
  size integer NOT NULL,
  data bytea NOT NULL
);

CREATE TABLE IF NOT EXISTS posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  excerpt text NOT NULL DEFAULT '',
  content text NOT NULL DEFAULT '',
  cover_id uuid REFERENCES media (id) ON DELETE SET NULL,
  cover_alt text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS site_content (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS admin_sessions (
  token_hash text PRIMARY KEY,
  password_check text NOT NULL,
  expires_at timestamptz NOT NULL
);

CREATE TABLE IF NOT EXISTS rate_events (
  bucket text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS rate_events_bucket ON rate_events (bucket, created_at);
`;

const shared = globalThis as unknown as { lvmrPool?: Pool; lvmrSchema?: Promise<unknown> };

async function getPool(): Promise<Pool> {
  if (!connectionString) throw new Error("DATABASE_URL is not set.");
  if (!shared.lvmrPool) {
    shared.lvmrPool = new Pool({
      connectionString,
      max: 3,
      idleTimeoutMillis: 5_000,
      connectionTimeoutMillis: 10_000,
    });
    /* An idle connection dropped by the host must not crash the process. */
    shared.lvmrPool.on("error", (error) => console.error("Postgres pool error", error));
  }
  const pool = shared.lvmrPool;
  shared.lvmrSchema ??= pool.query(SCHEMA).catch((error) => {
    shared.lvmrSchema = undefined;
    throw error;
  });
  await shared.lvmrSchema;
  return pool;
}

export async function query<Row extends QueryResultRow>(text: string, values: unknown[] = []): Promise<Row[]> {
  const pool = await getPool();
  return (await pool.query<Row>(text, values)).rows;
}

/** Reads for public pages. Without a database they show the original site. A failure during a build must not block
    the deployment; at runtime it is thrown, so Next keeps serving the last good page. */
export async function publicRead<T>(read: () => Promise<T>, empty: T): Promise<T> {
  if (!isDatabaseConfigured) return empty;
  try {
    return await read();
  } catch (error) {
    if (process.env.NEXT_PHASE !== "phase-production-build") throw error;
    console.error("Page built without its saved content: database unreachable.", error);
    return empty;
  }
}

export async function transaction<T>(run: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await (await getPool()).connect();
  try {
    await client.query("BEGIN");
    const result = await run(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Ids come from URLs: anything that is not a uuid would make Postgres throw instead of finding nothing. */
export const isUuid = (value: unknown): value is string => typeof value === "string" && UUID.test(value);
