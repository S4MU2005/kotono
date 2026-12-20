import type { Course, ExerciseDefinition, Facet, Track } from "@/modules/content/schema";

export type DueKey = { itemId: string; facet: Facet; dueAt: string };
export type ExerciseRef = { exercise: ExerciseDefinition; lessonId: string; isAssessment: boolean };

function hash(s: string) {
  let h = 2166136261;
  for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

/** Exercícios que podem entrar na revisão: os base e as variantes da trilha, só de aulas que o aluno já abriu. */
export function reviewExerciseRefs(course: Course | null | undefined, track: Track, opened: ReadonlySet<string>): ExerciseRef[] {
  if (!course) return [];
  return course.units.flatMap((u) =>
    u.lessons.filter((l) => opened.has(l.id)).flatMap((l) =>
      l.exercises
        .filter((exercise) => !exercise.variantOf || exercise.track === track)
        .map((exercise) => ({ exercise, lessonId: l.id, isAssessment: Boolean(l.isAssessment) })),
    ),
  );
}

/**
 * Só as facetas que algum exercício disponível consegue revisar. Uma faceta sem exercício
 * (por exemplo, semeada pelo nivelamento) nunca entra numa sessão; contá-la como pendente
 * deixaria o painel com revisões que o aluno não tem como fazer.
 */
export function reviewableKeys<T extends { itemId: string; facet: Facet }>(keys: T[], refs: ExerciseRef[]): T[] {
  const trained = new Set(refs.flatMap((r) => r.exercise.targets.map((t) => `${t.itemId}|${t.facet}`)));
  return keys.filter((k) => trained.has(`${k.itemId}|${k.facet}`));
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
