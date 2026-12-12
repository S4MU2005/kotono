import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";

/**
 * Banco Postgres em memória (PGlite) que imita o necessário do Supabase:
 * schema `auth`, `auth.uid()`, roles `anon`/`authenticated`/`service_role`
 * e os privilégios padrão que o Supabase concede no schema public.
 * Usado porque esta máquina não tem Docker para o Supabase local.
 */
const SUPABASE_STUB = `
  create role anon nologin;
  create role authenticated nologin;
  create role service_role nologin bypassrls;

  create schema auth;
  create table auth.users (
    id uuid primary key,
    email text unique
  );
  create function auth.uid() returns uuid
    language sql stable
    as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;

  grant usage on schema auth to anon, authenticated, service_role;
  grant execute on function auth.uid() to anon, authenticated, service_role;
  grant usage on schema public to anon, authenticated, service_role;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
  alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
`;

const MIGRATIONS_DIR = path.resolve(__dirname, "../../../supabase/migrations");

export type TestDb = {
  /** Executa SQL como superusuário (seed de teste). */
  admin(sql: string, params?: unknown[]): Promise<Record<string, unknown>[]>;
  /** Executa SQL como o usuário autenticado `userId`, com RLS valendo. */
  asUser(userId: string, sql: string, params?: unknown[]): Promise<Record<string, unknown>[]>;
  /** Executa SQL como visitante anônimo. */
  asAnon(sql: string, params?: unknown[]): Promise<Record<string, unknown>[]>;
  close(): Promise<void>;
};

export async function createTestDb(): Promise<TestDb> {
  const db = new PGlite();
  await db.exec(SUPABASE_STUB);
  const files = readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith(".sql"))
    .sort();
  for (const file of files) {
    await db.exec(readFileSync(path.join(MIGRATIONS_DIR, file), "utf8"));
  }

  async function runAs(
    role: "anon" | "authenticated",
    sub: string | null,
    sql: string,
    params: unknown[] = [],
  ) {
    return db.transaction(async (tx) => {
      await tx.query(`select set_config('request.jwt.claim.sub', $1, true)`, [sub ?? ""]);
      await tx.exec(`set local role ${role}`);
      const result = await tx.query<Record<string, unknown>>(sql, params);
      return result.rows;
    });
  }

  return {
    admin: async (sql, params = []) => {
      if (params.length === 0) {
        const results = await db.exec(sql);
        return (results.at(-1)?.rows ?? []) as Record<string, unknown>[];
      }
      return (await db.query<Record<string, unknown>>(sql, params)).rows;
    },
    asUser: (userId, sql, params) => runAs("authenticated", userId, sql, params),
    asAnon: (sql, params) => runAs("anon", null, sql, params),
    close: () => db.close(),
  };
}
