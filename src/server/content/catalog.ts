import "server-only";
import { courses } from "../../../content";
import type { Course, ExerciseDefinition, LearningItem, Lesson, Unit } from "@/modules/content/schema";

/**
 * Conteúdo lido do repositório (fonte da verdade), só no servidor.
 * O banco tem uma cópia (seed) para as chaves estrangeiras das tentativas.
 */
type LessonEntry = { lesson: Lesson; unit: Unit; course: Course };

const exercises = new Map<string, { exercise: ExerciseDefinition; lessonId: string }>();
const lessons = new Map<string, LessonEntry>();
const items = new Map<string, LearningItem>();

for (const course of courses) {
  for (const item of course.items) items.set(item.id, item);
  for (const unit of course.units) {
    for (const lesson of unit.lessons) {
      lessons.set(lesson.id, { lesson, unit, course });
      for (const exercise of lesson.exercises) exercises.set(exercise.id, { exercise, lessonId: lesson.id });
    }
  }
}

export const catalog = {
  courses: () => courses,
  course: (language: string) => courses.find((c) => c.language === language) ?? null,
  exercise: (id: string) => exercises.get(id) ?? null,
  lesson: (id: string) => lessons.get(id) ?? null,
  item: (id: string) => items.get(id) ?? null,
};
