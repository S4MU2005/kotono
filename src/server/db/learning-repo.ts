import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { LearningRepo, MemoryKey } from "@/server/learning/process-attempt";
import { memoryKey } from "@/server/learning/process-attempt";
import type { MemoryCard } from "@/modules/learning/memory";

/** Repositório com o cliente do usuário: o RLS garante que só as linhas dele são tocadas. */
export function createLearningRepo(db: SupabaseClient, userId: string): LearningRepo {
  return {
    async insertAttempt(row) {
      const { data, error } = await db
        .from("attempts")
        .insert({
          user_id: userId,
          exercise_id: row.exerciseId,
          answer: row.answer,
          correct: row.correct,
          score: row.score,
          time_ms: row.timeMs,
          hints_used: row.hintsUsed,
          confidence: row.confidence,
        })
        .select("id")
        .single();
      if (error) throw new Error(`attempts: ${error.message}`);
      return { id: data.id as string };
    },
    async insertErrorEvents(rows) {
      const { error } = await db
        .from("error_events")
        .insert(rows.map((r) => ({ user_id: userId, attempt_id: r.attemptId, item_id: r.itemId, tag: r.tag })));
      if (error) throw new Error(`error_events: ${error.message}`);
    },
    async getMemoryCards(keys: MemoryKey[]) {
      const ids = [...new Set(keys.map((k) => k.itemId))];
      const { data, error } = await db.from("memory_states").select("item_id, facet, card").in("item_id", ids);
      if (error) throw new Error(`memory_states: ${error.message}`);
      const map = new Map<string, MemoryCard>();
      for (const row of data ?? []) map.set(memoryKey({ itemId: row.item_id, facet: row.facet }), row.card as MemoryCard);
      return map;
    },
    async saveMemory(key, card, grade, revlog) {
      const { error } = await db.from("memory_states").upsert({
        user_id: userId,
        item_id: key.itemId,
        facet: key.facet,
        card,
        due_at: card.dueAt,
        stability: card.stability,
        difficulty: card.difficulty,
        state: String(card.state),
        updated_at: new Date().toISOString(),
      });
      if (error) throw new Error(`memory_states: ${error.message}`);
      const log = await db.from("review_logs").insert({ user_id: userId, item_id: key.itemId, facet: key.facet, grade, revlog });
      if (log.error) throw new Error(`review_logs: ${log.error.message}`);
    },
  };
}
