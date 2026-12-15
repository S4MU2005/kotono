import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestDb, type TestDb } from "./harness";

const A = "00000000-0000-4000-8000-00000000000a";
const B = "00000000-0000-4000-8000-00000000000b";

let db: TestDb;

beforeAll(async () => {
  db = await createTestDb();
  await db.admin(`insert into auth.users (id, email) values ($1, 'a@teste.dev'), ($2, 'b@teste.dev')`, [A, B]);

  // Conteúdo mínimo (o seed real roda com service role).
  await db.admin(`
    insert into public.curriculum_versions (id, language, version) values ('ja-1', 'ja', 1);
    insert into public.levels (id, language, position, title) values ('ja.l1', 'ja', 1, '{"pt-BR":"Primeiros passos"}');
    insert into public.units (id, level_id, position, title) values ('ja.l1.u1', 'ja.l1', 1, '{"pt-BR":"Prazer"}');
    insert into public.lessons (id, unit_id, position, version, can_do, blocks)
      values ('ja.l1.u1.1', 'ja.l1.u1', 1, 1, '{"pt-BR":"Reconhecer vogais"}', '[]');
    insert into public.learning_items (id, language, kind, fields, level)
      values ('ja.kana.a', 'ja', 'kana', '{"text":"あ","reading":"a"}', 1);
    insert into public.exercises (id, lesson_id, position, type, payload, targets)
      values ('ja.l1.u1.1.e1', 'ja.l1.u1.1', 1, 'multiple_choice', '{}', '[]');
    insert into public.exercise_answer_keys (exercise_id, answer_key)
      values ('ja.l1.u1.1.e1', '{"correct":"a"}');
  `);

  await db.asUser(A, `insert into public.learning_profiles (user_id, language, daily_minutes) values ($1, 'ja', 15)`, [A]);
  await db.asUser(
    A,
    `insert into public.memory_states (user_id, item_id, facet, card, due_at) values ($1, 'ja.kana.a', 'reading', '{}', now())`,
    [A],
  );
});

afterAll(async () => {
  await db.close();
});

describe("RLS dos dados do aluno", () => {
  it("A lê o próprio perfil", async () => {
    const rows = await db.asUser(A, `select * from public.learning_profiles`);
    expect(rows).toHaveLength(1);
  });

  it("B não vê o perfil de A", async () => {
    const rows = await db.asUser(B, `select * from public.learning_profiles`);
    expect(rows).toHaveLength(0);
  });

  it("B não altera nem apaga a memória de A", async () => {
    await db.asUser(B, `update public.memory_states set due_at = now() + interval '1 day'`);
    await db.asUser(B, `delete from public.memory_states`);
    const rows = await db.admin(`select * from public.memory_states where user_id = $1`, [A]);
    expect(rows).toHaveLength(1);
    expect(new Date(rows[0].due_at as string).getTime()).toBeLessThanOrEqual(Date.now());
  });

  it("A não insere dados em nome de B", async () => {
    await expect(
      db.asUser(A, `insert into public.learning_profiles (user_id, language, daily_minutes) values ($1, 'ko', 10)`, [B]),
    ).rejects.toThrow(/row-level security/i);
  });

  it("a Missão de A só é vista e alterada por A", async () => {
    await db.asUser(A, `insert into public.lesson_progress (user_id, lesson_id, status, mission) values ($1, 'ja.l1.u1.1', 'in_progress', '{"startedAt":"2026-01-01T00:00:00Z"}')`, [A]);
    expect(await db.asUser(B, `select mission from public.lesson_progress`)).toHaveLength(0);
    await db.asUser(B, `update public.lesson_progress set mission = '{"passedAt":"2026-01-01T00:00:00Z"}'`);
    const rows = await db.asUser(A, `select mission from public.lesson_progress`);
    expect(rows[0].mission).toEqual({ startedAt: "2026-01-01T00:00:00Z" });
  });

  it("anon não lê dados de aluno", async () => {
    await expect(db.asAnon(`select * from public.memory_states`)).rejects.toThrow(/permission denied/i);
  });
});

describe("conteúdo pedagógico", () => {
  it("authenticated lê aulas e exercícios", async () => {
    expect(await db.asUser(A, `select id from public.lessons`)).toHaveLength(1);
    expect(await db.asUser(A, `select id from public.exercises`)).toHaveLength(1);
  });

  it("authenticated não escreve conteúdo", async () => {
    await expect(
      db.asUser(A, `update public.lessons set position = 9`),
    ).rejects.toThrow(/permission denied/i);
  });

  it("o gabarito é inacessível para authenticated e anon", async () => {
    await expect(db.asUser(A, `select * from public.exercise_answer_keys`)).rejects.toThrow(/permission denied/i);
    await expect(db.asAnon(`select * from public.exercise_answer_keys`)).rejects.toThrow(/permission denied/i);
  });

  it("anon não lê conteúdo", async () => {
    await expect(db.asAnon(`select * from public.lessons`)).rejects.toThrow(/permission denied/i);
  });
});

describe("apagar a conta", () => {
  it("remove todos os dados do usuário em cascata", async () => {
    await db.admin(`delete from auth.users where id = $1`, [A]);
    const profiles = await db.admin(`select * from public.learning_profiles where user_id = $1`, [A]);
    const memory = await db.admin(`select * from public.memory_states where user_id = $1`, [A]);
    expect(profiles).toHaveLength(0);
    expect(memory).toHaveLength(0);
  });
});
