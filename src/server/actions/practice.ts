"use server";
import { snapshot, merge } from "@/modules/learning/notebook";
import {
  createSupabaseServerClient,
  getCurrentUserId,
} from "@/server/db/supabase-server";
import { z } from "zod";
export async function syncPractice(raw: unknown) {
  const input = z.object({ owner: z.uuid(), book: snapshot }).safeParse(raw);
  if (!input.success) return null;
  const id = await getCurrentUserId();
  if (!id || id !== input.data.owner) return null;
  const db = await createSupabaseServerClient();
  if (!db) return null;
  for (let retry = 0; retry < 3; retry++) {
    const { data, error } = await db
      .from("practice_notebooks")
      .select("snapshot,revision")
      .eq("user_id", id)
      .maybeSingle();
    if (error) return null;
    const old = data ? snapshot.safeParse(data.snapshot) : null;
    if (old && !old.success) return null;
    const book = old ? merge(input.data.book, old.data) : input.data.book;
    const write = data
      ? db
          .from("practice_notebooks")
          .update({ snapshot: book, revision: data.revision + 1 })
          .eq("user_id", id)
          .eq("revision", data.revision)
      : db.from("practice_notebooks").insert({ user_id: id, snapshot: book });
    const result = await write.select("revision").maybeSingle();
    if (result.data) return book;
    if (result.error && result.error.code !== "23505") return null;
  }
  return null;
}
