import type { ExerciseDefinition, Facet } from "@/modules/content/schema";

export type DueKey = { itemId: string; facet: Facet; dueAt: string };
export type ExerciseRef = { exercise: ExerciseDefinition; lessonId: string; isAssessment: boolean };

function hash(s: string) {
  let h = 2166136261;
  for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

/**
 * Monta uma sessão de revisão: para cada faceta vencida (mais atrasada primeiro), um exercício
 * que treina exatamente aquele item e habilidade. Prefere exercícios de aula (não de avaliação),
 * varia a escolha pelo `seed`, não repete exercícios e intercala aulas diferentes.
 */
export function buildReviewSession(due: DueKey[], refs: ExerciseRef[], opts: { limit: number; seed: string }): string[] {
  const byKey = new Map<string, ExerciseRef[]>();
  for (const ref of refs) {
    for (const t of ref.exercise.targets) {
      const key = `${t.itemId}|${t.facet}`;
      const list = byKey.get(key) ?? [];
      list.push(ref);
      byKey.set(key, list);
    }
  }

  const ordered = [...due].sort((a, b) => a.dueAt.localeCompare(b.dueAt));
  const chosen: ExerciseRef[] = [];
  const used = new Set<string>();
  for (const d of ordered) {
    if (chosen.length >= opts.limit) break;
    const candidates = (byKey.get(`${d.itemId}|${d.facet}`) ?? []).filter((r) => !used.has(r.exercise.id));
    if (candidates.length === 0) continue;
    const pool = candidates.some((c) => !c.isAssessment) ? candidates.filter((c) => !c.isAssessment) : candidates;
    const pick = pool[hash(`${opts.seed}|${d.itemId}|${d.facet}`) % pool.length];
    chosen.push(pick);
    used.add(pick.exercise.id);
  }

  // Intercalar: evita dois exercícios seguidos da mesma aula quando possível.
  const result: ExerciseRef[] = [];
  const rest = [...chosen];
  while (rest.length > 0) {
    const last = result.at(-1)?.lessonId;
    const i = rest.findIndex((r) => r.lessonId !== last);
    result.push(rest.splice(i === -1 ? 0 : i, 1)[0]);
  }
  return result.map((r) => r.exercise.id);
}
