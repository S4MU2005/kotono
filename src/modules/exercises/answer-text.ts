import type { Language } from "@/modules/content/schema";
import type { Answer } from "./evaluate";
import type { PublicExercise } from "./public";
import { textLang } from "./text-lang";

export type AnswerLine = { text: string; lang?: Language };

/**
 * Escreve uma resposta (do aluno ou a certa) como texto, para a lista do que foi errado.
 * Com `onlyWrong`, pares e turnos trazem só o que difere da outra resposta.
 */
export function describeAnswer(exercise: PublicExercise, answer: Answer, onlyWrong?: Answer): AnswerLine[] {
  const line = (text: string): AnswerLine => ({ text, lang: textLang(text, exercise.lang) });
  if ("text" in answer) return [line(answer.text)];
  if ("order" in answer) return [line(answer.order.join(exercise.lang === "ja" ? "" : " "))];
  if ("index" in answer) {
    return exercise.type === "error_identification" && exercise.payload.segments[answer.index] ? [line(exercise.payload.segments[answer.index])] : [];
  }
  if ("optionId" in answer) {
    if (!("options" in exercise.payload)) return [];
    const option = (exercise.payload.options as { id: string; text: string }[]).find((o) => typeof o === "object" && o.id === answer.optionId);
    return option ? [line(option.text)] : [];
  }
  if ("pairs" in answer) {
    if (exercise.type !== "match_pairs") return [];
    const other = onlyWrong && "pairs" in onlyWrong ? onlyWrong.pairs : null;
    return exercise.payload.left
      .filter((l) => answer.pairs[l.id] && other?.[l.id] !== answer.pairs[l.id])
      .map((l) => line(`${l.text} = ${exercise.payload.right.find((r) => r.id === answer.pairs[l.id])?.text ?? ""}`));
  }
  if (exercise.type !== "roleplay") return [];
  const other = onlyWrong && "choices" in onlyWrong ? onlyWrong.choices : null;
  return exercise.payload.turns.flatMap((turn, i) => {
    const id = answer.choices[String(i)];
    if (turn.speaker !== "learner" || !id || other?.[String(i)] === id) return [];
    const option = turn.options.find((o) => o.id === id);
    return option ? [line(option.text)] : [];
  });
}
