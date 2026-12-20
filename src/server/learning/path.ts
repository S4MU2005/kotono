import "server-only";
import type { Course } from "@/modules/content/schema";
import type { InstructionLocale } from "@/modules/i18n/locales";
import { pickText } from "@/modules/i18n/content";
import type { PathCourse, PathLesson } from "@/components/learn/path-view";
import { isStamped, isUnlocked, lessonGlyph, type LessonProgress, type LessonStatus } from "./queries";

/** Monta a trilha para a tela: estado de cada aula a partir do progresso do aluno. */
export function buildPath(courses: Course[], progress: Map<string, LessonProgress>, mastered: ReadonlySet<string>, inst: InstructionLocale): PathCourse[] {
  return courses.map((course) => ({
    language: course.language,
    title: pickText(course.level.title, inst),
    canDo: pickText(course.level.canDo, inst),
    units: course.units.map((unit) => ({
      id: unit.id,
      number: unit.position,
      title: pickText(unit.title, inst),
      lessons: unit.lessons.map((lesson) => {
        const p = progress.get(lesson.id);
        const unlocked = isUnlocked(lesson, progress);
        const status: LessonStatus | "locked" = !unlocked && !p ? "locked" : p?.status === "completed" && mastered.has(lesson.id) ? "mastered" : (p?.status ?? "not_started");
        return {
          id: lesson.id,
          number: lesson.isAssessment ? null : `${unit.position}.${lesson.position}`,
          title: pickText(lesson.title, inst),
          canDo: pickText(lesson.canDo, inst),
          glyph: lessonGlyph(lesson, course.language),
          isMission: Boolean(lesson.isAssessment),
          status,
          missionPending: Boolean(lesson.isAssessment && (status === "completed" || status === "mastered") && !isStamped(lesson, progress)),
        };
      }),
    })),
  }));
}

/** Aula com carimbo: concluída (ou dominada) e, se for Missão, aprovada. */
export const isDone = (l: PathLesson) => !l.missionPending && (l.status === "completed" || l.status === "mastered");

/**
 * A aula em que o aluno está: a primeira aberta e ainda não concluída, a mesma regra da próxima aula do painel.
 * Uma Missão concluída sem aprovação não prende a trilha: aparece como pendente, e a aula atual segue adiante.
 */
export function currentLessonId(course: PathCourse): string | null {
  for (const unit of course.units) for (const l of unit.lessons) if (l.status === "not_started" || l.status === "in_progress") return l.id;
  return null;
}
