import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";

const state = vi.hoisted(() => ({ progress: [] as object[], memory: [] as object[] }));
vi.mock("@/server/db/supabase-server", () => ({
  createSupabaseServerClient: async () => ({ from: () => ({ select: async () => ({ data: state.progress }) }) }),
}));
vi.mock("@/server/db/read-all", () => ({ readAll: async () => state.memory }));

const { loadLibraryScript, loadLibraryVocab } = await import("@/server/learning/library");
const db = {} as SupabaseClient;
const row = (item_id: string, facet: string, spacedHits: number) => ({ item_id, facet, due_at: "2026-12-20T00:00:00Z", card: { reps: 1, state: 2, spacedHits } });
const opened = (...ids: string[]) => ids.map((lesson_id) => ({ lesson_id, status: "completed", current_block: 0, mission: null }));

describe("dados de Vocabulário e Escrita", () => {
  beforeEach(() => {
    state.progress = [];
    state.memory = [];
  });

  it("frases só de aulas abertas, com a aula de cada uma", async () => {
    state.memory = [row("ja.w.watashi", "reading", 1)];
    state.progress = opened("ja.l1.u1.4");
    const { entries, next } = await loadLibraryVocab(db, "ja", "pt-BR");
    expect(entries).toHaveLength(1);
    expect(entries[0].lesson?.id).toBe("ja.l1.u1.4");
    expect(entries[0].sentences.map((s) => s.text)).toEqual(["わたしは マリアです。"]);
    expect(entries[0].sentences[0].lesson.id).toBe("ja.l1.u1.4");
    expect(next?.words).toEqual(["あさ", "いす", "かさ", "すし"]);
  });

  it("sem aula aberta: nada de frases nem link", async () => {
    state.memory = [row("ja.w.watashi", "reading", 0)];
    const { entries } = await loadLibraryVocab(db, "ja", "en");
    expect(entries[0]).toMatchObject({ lesson: null, sentences: [], status: "learning" });
  });

  it("caracteres: status de leitura e se a aula já os mostrou", async () => {
    state.memory = [row("ko.jamo.a", "reading", 1)];
    state.progress = opened("ko.l1.u1.1");
    const { chars, words } = await loadLibraryScript(db, "ko", "pt-BR");
    const get = (id: string) => chars.find((c) => c.itemId === id);
    expect(get("ko.jamo.a")).toMatchObject({ status: "known", opened: true });
    expect(get("ko.jamo.o")).toMatchObject({ status: "new", opened: true });
    expect(get("ko.jamo.g")).toMatchObject({ status: "new", opened: false });
    expect(words.map((w) => w.text)).toEqual(["아이", "오이"]);
  });
});
