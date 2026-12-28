import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { test, expect } from "vitest";
test("notebooks are private and stale revisions cannot overwrite changes", async () => {
  const db = new PGlite();
  try {
    const a = "00000000-0000-4000-8000-000000000001",
      b = "00000000-0000-4000-8000-000000000002";
    await db.exec(`create role anon; create role authenticated;create schema auth; grant usage on schema auth to authenticated;
 create table auth.users(id uuid primary key);insert into auth.users values ('${a}'),('${b}');
 create function auth.uid() returns uuid language sql as $$select current_setting('app.uid')::uuid$$;`);
    await db.exec(
      readFileSync("supabase/migrations/20261228000100_practice.sql", "utf8"),
    );
    await db.exec("set role anon");
    await expect(
      db.query("select * from practice_notebooks"),
    ).rejects.toThrow();
    await db.exec(
      `reset role; set role authenticated;set app.uid='${a}';insert into practice_notebooks(user_id,snapshot)values('${a}','{}')`,
    );
    expect(
      (
        await db.query(
          "update practice_notebooks set revision=2 where revision=1 returning revision",
        )
      ).rows,
    ).toHaveLength(1);
    expect(
      (
        await db.query(
          "update practice_notebooks set revision=3 where revision=1 returning revision",
        )
      ).rows,
    ).toHaveLength(0);
    await db.exec(`set app.uid='${b}'`);
    expect(
      (await db.query("select * from practice_notebooks")).rows,
    ).toHaveLength(0);
    expect(
      (
        await db.query(
          "update practice_notebooks set revision=3 returning revision",
        )
      ).rows,
    ).toHaveLength(0);
    await expect(
      db.exec(
        `insert into practice_notebooks(user_id,snapshot)values('${a}','{}')`,
      ),
    ).rejects.toThrow();
  } finally {
    await db.close();
  }
});
