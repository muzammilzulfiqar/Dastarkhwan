import { neon } from "@neondatabase/serverless";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;
type Sql = (strings: TemplateStringsArray, ...values: unknown[]) => Promise<Row[]>;

let _sql: Sql | null = null;
let schemaReady: Promise<void> | null = null;

function connectionString() {
  const url =
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.DATABASE_URL_UNPOOLED;
  if (!url) {
    throw new Error(
      "Database is not connected. Connect a Neon database to this Vercel project (Storage → Connect Database → Neon)."
    );
  }
  return url;
}

function client(): Sql {
  if (_sql) return _sql;
  const url = connectionString();
  if (/@(localhost|127\.0\.0\.1)[:/]/.test(url)) {
    // Local development against a plain Postgres server (the Neon driver needs a Neon endpoint).
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { Pool } = require("pg") as typeof import("pg");
    const pool = new Pool({ connectionString: url });
    _sql = async (strings, ...values) => {
      const text = strings.reduce((acc, str, i) => acc + str + (i < values.length ? `$${i + 1}` : ""), "");
      return (await pool.query(text, values)).rows;
    };
  } else {
    _sql = neon(url) as unknown as Sql;
  }
  return _sql;
}

async function ensureSchema() {
  const sql = client();
  await sql`CREATE TABLE IF NOT EXISTS dk_users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE,
    phone TEXT UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )`;
  await sql`CREATE TABLE IF NOT EXISTS dk_recipes (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES dk_users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL DEFAULT '',
    cuisine TEXT NOT NULL DEFAULT '',
    difficulty TEXT NOT NULL DEFAULT 'Easy',
    prep_minutes INT NOT NULL DEFAULT 0,
    cook_minutes INT NOT NULL DEFAULT 0,
    servings INT NOT NULL DEFAULT 4,
    ingredients JSONB NOT NULL DEFAULT '[]',
    steps JSONB NOT NULL DEFAULT '[]',
    notes TEXT NOT NULL DEFAULT '',
    tags JSONB NOT NULL DEFAULT '[]',
    source TEXT NOT NULL DEFAULT '',
    rating INT NOT NULL DEFAULT 0,
    is_favorite BOOLEAN NOT NULL DEFAULT false,
    times_cooked INT NOT NULL DEFAULT 0,
    last_cooked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )`;
  await sql`CREATE INDEX IF NOT EXISTS dk_recipes_user_idx ON dk_recipes(user_id, updated_at DESC)`;
  await sql`CREATE TABLE IF NOT EXISTS dk_shares (
    token TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES dk_users(id) ON DELETE CASCADE,
    title TEXT NOT NULL DEFAULT '',
    recipe_ids JSONB NOT NULL DEFAULT '[]',
    pin TEXT,
    pin_fails INT NOT NULL DEFAULT 0,
    pin_locked_until TIMESTAMPTZ,
    duration TEXT NOT NULL DEFAULT 'forever',
    expires_at TIMESTAMPTZ,
    views INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )`;
  await sql`CREATE INDEX IF NOT EXISTS dk_shares_user_idx ON dk_shares(user_id, created_at DESC)`;
}

/** Returns the SQL tag function, making sure the tables exist first. */
export async function db() {
  if (!schemaReady) {
    schemaReady = ensureSchema().catch((e) => {
      schemaReady = null;
      throw e;
    });
  }
  await schemaReady;
  return client();
}

export function newId(prefix = "") {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  const s = Array.from(bytes, (b) => b.toString(36).padStart(2, "0")).join("").slice(0, 16);
  return prefix + s;
}
