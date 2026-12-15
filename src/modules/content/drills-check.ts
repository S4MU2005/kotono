import type { Course, LocalizedText } from "./schema";
import { trainedTags } from "@/modules/learning/error-journey";
import { TAG_LABELS } from "@/modules/learning/weak-spots";

/** Mínimo de exercícios por erro: a superação pede acertos em 3 dias, e repetir o mesmo mediria memória. */
export const MIN_DRILL_EXERCISES = 3;

/** Todo erro nomeado no conteúdo precisa de nome e contraste nos dois idiomas e de exercícios para treinar. */
export function checkDrills(courses: Course[], contrasts: Record<string, LocalizedText>): string[] {
  const problems: string[] = [];
  const exercises = new Map<string, number>();
  for (const course of courses) {
    for (const lesson of course.units.flatMap((u) => u.lessons)) {
      for (const ex of lesson.exercises) {
        for (const tag of trainedTags(ex)) {
          const trains = !lesson.isAssessment && !ex.variantOf;
          exercises.set(tag, (exercises.get(tag) ?? 0) + (trains ? 1 : 0));
        }
      }
    }
  }
  for (const [tag, count] of exercises) {
    if (!TAG_LABELS[tag]?.["pt-BR"] || !TAG_LABELS[tag]?.en) problems.push(`${tag}: sem nome em pt-BR e inglês (TAG_LABELS)`);
    if (!contrasts[tag]?.["pt-BR"] || !contrasts[tag]?.en) problems.push(`${tag}: sem contraste em content/drills.ts`);
    if (count < MIN_DRILL_EXERCISES) problems.push(`${tag}: só ${count} exercício(s) de treino (mínimo ${MIN_DRILL_EXERCISES})`);
  }
  for (const tag of Object.keys(contrasts)) if (!exercises.has(tag)) problems.push(`${tag}: tem treino, mas nenhum exercício detecta esse erro`);
  return problems;
}
