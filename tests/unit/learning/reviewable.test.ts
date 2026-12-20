import { describe, expect, it } from "vitest";
import type { Course, ExerciseDefinition, Facet } from "@/modules/content/schema";
import { buildReviewSession, reviewableKeys, reviewExerciseRefs } from "@/modules/learning/review-session";
import { scriptItems, SCRIPT_LESSONS } from "@/modules/onboarding/placement";
import { courses } from "../../../content";

const ja = courses.find((c) => c.language === "ja")!;
const ko = courses.find((c) => c.language === "ko")!;
const allLessons = (c: Course) => new Set(c.units.flatMap((u) => u.lessons.map((l) => l.id)));
const DUE = "2026-01-01T00:00:00Z";

/** As linhas que o onboarding grava quando o nivelamento é aprovado (src/server/actions/onboarding.ts). */
function placementRows(course: Course) {
  return scriptItems(course).flatMap((item) =>
    (["reading", "listening", "writing"] as const).map((facet) => ({ itemId: item.id, facet: facet as Facet, dueAt: DUE })),
  );
}

describe("reviewableKeys: a contagem bate com o que a sessão consegue mostrar", () => {
  for (const course of [ja, ko]) {
    it(`${course.language}: cada faceta contada gera um exercício na sessão, e só elas`, () => {
      // Aluno aprovado no nivelamento: as aulas de silabário ficam "mastered" (abertas).
      const refs = reviewExerciseRefs(course, "culture", new Set(SCRIPT_LESSONS[course.language]));
      for (const key of placementRows(course)) {
        const counted = reviewableKeys([key], refs).length;
        const served = buildReviewSession([key], refs, { limit: 10, seed: "s" }).length;
        expect(counted, `${key.itemId}|${key.facet}`).toBe(served);
      }
    });
  }

  it("contagem em facetas, sessão em exercícios: não são iguais, mas a sessão cobre todas as facetas contadas", () => {
    for (const course of [ja, ko]) {
      const refs = reviewExerciseRefs(course, "culture", allLessons(course));
      const counted = reviewableKeys(placementRows(course), refs);
      const ids = buildReviewSession(counted, refs, { limit: 10_000, seed: "s" });
      const reviewed = new Set(ids.flatMap((id) => refs.find((r) => r.exercise.id === id)!.exercise.targets.map((t) => `${t.itemId}|${t.facet}`)));
      for (const k of counted) expect(reviewed.has(`${k.itemId}|${k.facet}`), `${k.itemId}|${k.facet}`).toBe(true);
      expect(ids.length).toBeGreaterThan(0);
      expect(ids.length).toBeLessThanOrEqual(counted.length);
    }
  });

  it("duas facetas vencidas no mesmo exercício: contam 2, a sessão mostra 1 exercício que revisa as duas", () => {
    const refs = reviewExerciseRefs(ja, "culture", allLessons(ja));
    const multi = refs.find((r) => {
      const keys = new Set(r.exercise.targets.map((t) => `${t.itemId}|${t.facet}`));
      // Só ele treina essas facetas: a sessão não tem alternativa e precisa reaproveitá-lo.
      return keys.size >= 2 && [...keys].every((k) => refs.filter((o) => o.exercise.targets.some((t) => `${t.itemId}|${t.facet}` === k)).length === 1);
    });
    expect(multi, "o conteúdo tem um exercício exclusivo com duas facetas").toBeDefined();
    const [a, b] = multi!.exercise.targets;
    const due = [
      { itemId: a.itemId, facet: a.facet, dueAt: DUE },
      { itemId: b.itemId, facet: b.facet, dueAt: DUE },
    ];
    expect(reviewableKeys(due, refs)).toHaveLength(2);
    expect(buildReviewSession(due, refs, { limit: 10, seed: "s" })).toEqual([multi!.exercise.id]);
  });

  it("dado legado do nivelamento: as facetas sem exercício deixam de contar, as demais continuam", () => {
    const rows = placementRows(ja);
    const refs = reviewExerciseRefs(ja, "culture", allLessons(ja));
    const kept = reviewableKeys(rows, refs);
    expect(kept.length).toBeGreaterThan(0);
    expect(kept.length).toBeLessThan(rows.length);
    // A função só filtra a contagem: não muda nem descarta as linhas recebidas.
    expect(rows.length).toBe(placementRows(ja).length);
    const session = buildReviewSession(kept, refs, { limit: 1000, seed: "s" });
    expect(session.length).toBeGreaterThan(0);
  });

  it("sem nenhum exercício disponível, nada conta como pendente", () => {
    expect(reviewableKeys(placementRows(ja), [])).toEqual([]);
    expect(reviewExerciseRefs(undefined, "culture", allLessons(ja))).toEqual([]);
    expect(reviewExerciseRefs(ja, "culture", new Set())).toEqual([]);
  });

  it("conteúdo acrescentado depois: a faceta antiga volta a contar e entra na sessão sem migração", () => {
    const refs = reviewExerciseRefs(ja, "culture", allLessons(ja));
    const orphan = placementRows(ja).find((k) => reviewableKeys([k], refs).length === 0)!;
    expect(orphan).toBeDefined();
    const base = refs[0];
    const added: ExerciseDefinition = { ...base.exercise, id: "ja.test.added", targets: [{ itemId: orphan.itemId, facet: orphan.facet }] } as ExerciseDefinition;
    const later = [...refs, { ...base, exercise: added }];
    expect(reviewableKeys([orphan], later)).toEqual([orphan]);
    expect(buildReviewSession([orphan], later, { limit: 10, seed: "s" })).toEqual(["ja.test.added"]);
  });

  it("filtros da sessão: só o idioma do curso, aulas abertas e a variante da trilha do aluno", () => {
    const opened = allLessons(ja);
    const culture = reviewExerciseRefs(ja, "culture", opened);
    expect(culture.every((r) => r.exercise.id.startsWith("ja."))).toBe(true);
    // Um item coreano nunca conta pelo curso japonês.
    expect(reviewableKeys([{ itemId: "ko.jamo.a", facet: "reading" as Facet }], culture)).toEqual([]);

    const variant = ja.units.flatMap((u) => u.lessons.flatMap((l) => l.exercises)).find((e) => e.variantOf && e.track);
    expect(variant).toBeDefined();
    const other = variant!.track === "travel" ? "study" : "travel";
    expect(reviewExerciseRefs(ja, variant!.track!, opened).some((r) => r.exercise.id === variant!.id)).toBe(true);
    expect(reviewExerciseRefs(ja, other, opened).some((r) => r.exercise.id === variant!.id)).toBe(false);

    // Aula não aberta não fornece exercícios.
    const first = ja.units[0].lessons[0];
    const without = new Set([...opened].filter((id) => id !== first.id));
    expect(reviewExerciseRefs(ja, "culture", without).some((r) => r.lessonId === first.id)).toBe(false);
  });
});
