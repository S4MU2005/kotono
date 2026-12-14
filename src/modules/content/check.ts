import type { Course, ExerciseDefinition } from "./schema";
import { validateCourse, type ValidationIssue } from "./schema";
import { evaluateExercise } from "@/modules/exercises/evaluate";
import { expandPattern } from "@/modules/exercises/text-match";

/** Roda cada resposta cadastrada no próprio corretor: o gabarito precisa concordar consigo mesmo. */
export function selfCheckExercise(ex: ExerciseDefinition): string[] {
  const problems: string[] = [];
  const expectCorrect = (answer: unknown, label: string) => {
    try {
      const r = evaluateExercise(ex, answer);
      if (!r.correct) problems.push(`${ex.id}: ${label} deveria ser aceito`);
    } catch (e) {
      problems.push(`${ex.id}: ${label} gerou erro: ${(e as Error).message}`);
    }
  };

  switch (ex.type) {
    case "multiple_choice":
    case "audio_to_text":
    case "character_recognition":
    case "register_choice":
      expectCorrect({ optionId: ex.answerKey.correct }, "a opção correta");
      break;
    case "word_order":
      ex.answerKey.orders.forEach((order, i) => expectCorrect({ order }, `a ordem ${i + 1}`));
      break;
    case "match_pairs":
      expectCorrect({ pairs: ex.answerKey.pairs }, "os pares");
      break;
    case "error_identification":
      expectCorrect({ index: ex.answerKey.wrongIndex }, "o índice do erro");
      break;
    case "roleplay":
      expectCorrect({ choices: ex.answerKey.correct }, "as escolhas corretas");
      break;
    default: {
      const key = ex.answerKey;
      expectCorrect({ text: key.model }, `a resposta modelo "${key.model}"`);
      for (const pattern of key.accepted) {
        for (const variant of expandPattern(pattern)) expectCorrect({ text: variant }, `"${variant}"`);
      }
      for (const err of key.knownErrors ?? []) {
        for (const variant of expandPattern(err.pattern)) {
          const r = evaluateExercise(ex, { text: variant });
          if (r.correct) problems.push(`${ex.id}: erro conhecido "${variant}" está sendo aceito`);
          else if (!r.errorTags.includes(err.tag)) problems.push(`${ex.id}: "${variant}" não recebe a tag ${err.tag}`);
        }
      }
    }
  }
  return problems;
}

export function checkCourse(course: Course): ValidationIssue[] {
  const issues = validateCourse(course);
  if (issues.some((i) => i.code === "schema")) return issues;
  for (const unit of course.units) {
    for (const lesson of unit.lessons) {
      for (const ex of lesson.exercises) {
        for (const message of selfCheckExercise(ex)) issues.push({ code: "self_check", path: ex.id, message });
      }
    }
  }
  return issues;
}
