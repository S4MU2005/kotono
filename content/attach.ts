import type { Course, ExerciseDefinition, LocalizedText, Track } from "../src/modules/content/schema";
import { loc, toExercise, type Txt } from "./authoring";
import { drills } from "./drills";

/**
 * A mesma pergunta em outra cena: só os textos do contexto mudam; alvos, resposta e correção
 * ficam iguais ao exercício base.
 */
export type Scene = Partial<Record<"prompt" | "situation" | "source" | "task" | "scenario" | "speaker" | "listener" | "translation" | "question", Txt>>;
export type Scenes = Record<string, { travel: Scene; study: Scene }>;

const same = (a: LocalizedText, b: LocalizedText) => a["pt-BR"] === b["pt-BR"];

function retell(ex: ExerciseDefinition, track: Track, scene: Scene): ExerciseDefinition {
  const { prompt, ...fields } = scene;
  const payload = { ...ex.payload } as Record<string, unknown>;
  for (const [field, text] of Object.entries(fields)) {
    if (!(field in payload)) throw new Error(`${ex.id}: não tem o campo ${field}`);
    payload[field] = loc(text);
  }
  const variant = { ...ex, id: `${ex.id}.${track}`, variantOf: ex.id, track, payload, prompt: prompt ? loc(prompt) : ex.prompt } as ExerciseDefinition;
  if (Object.keys(fields).length === 0 && same(variant.prompt, ex.prompt)) throw new Error(`${ex.id}: variante ${track} igual ao exercício base`);
  return variant;
}

/** Acrescenta às aulas as variantes de trilha e os exercícios extras do treino de erros. */
export function attach(course: Course, scenes: Scenes): Course {
  const pending = new Set(Object.keys(scenes));
  const extras = Object.entries(drills).flatMap(([tag, d]) => (d.extra ?? []).map((e) => ({ tag, ...e })));
  const result = {
    ...course,
    units: course.units.map((unit) => ({
      ...unit,
      lessons: unit.lessons.map((lesson) => ({
        ...lesson,
        exercises: [
          ...lesson.exercises.flatMap((ex) => {
            const s = scenes[ex.id];
            if (!s) return [ex];
            pending.delete(ex.id);
            return [ex, retell(ex, "travel", s.travel), retell(ex, "study", s.study)];
          }),
          ...extras.filter((e) => e.lesson === lesson.id).flatMap((e) => e.items.map((d) => ({ ...toExercise(lesson.id, d), drillFor: e.tag }))),
        ],
      })),
    })),
  };
  if (pending.size > 0) throw new Error(`Cenas para exercícios que não existem: ${[...pending].join(", ")}`);
  return result;
}
