import "server-only";
import type { Course } from "@/modules/content/schema";
import { lessonNotes, type LessonNotes } from "@/modules/learning/notes";
import { catalog } from "@/server/content/catalog";

/** Caderno: as notas das aulas que o aluno já abriu, na ordem da trilha. */
export function openedNotes(course: Course, opened: { has(lessonId: string): boolean }): LessonNotes[] {
  return course.units.flatMap((unit) => unit.lessons.filter((l) => opened.has(l.id)).flatMap((l) => lessonNotes(l, unit, catalog.item) ?? []));
}
