import type { Course } from "./schema";
import { exercisePositions } from "./positions";

/** Linhas do banco para um curso (mesmo formato do SQL de seed). */
export function courseToRows(course: Course) {
  const level = course.level;
  const units = course.units.map((u) => ({
    id: u.id, level_id: level.id, position: u.position, title: u.title, can_do: u.canDo, theme: u.theme,
  }));
  const lessons = course.units.flatMap((u) =>
    u.lessons.map((l) => ({
      id: l.id, unit_id: u.id, position: l.position, version: course.version, can_do: l.canDo,
      prerequisites: l.prerequisites,
      blocks: { title: l.title, isAssessment: l.isAssessment ?? false, blocks: l.blocks },
    })),
  );
  const allExercises = course.units.flatMap((u) =>
    u.lessons.flatMap((l) => {
      const positions = exercisePositions(l.exercises);
      return l.exercises.map((ex) => ({ ex, lessonId: l.id, position: positions.get(ex.id)! }));
    }),
  );
  return {
    curriculumVersion: { id: `${course.language}-${course.version}`, language: course.language, version: course.version },
    level: { id: level.id, language: course.language, position: level.position, title: level.title, can_do: level.canDo },
    items: course.items.map((item) => ({
      id: item.id, language: item.language, kind: item.kind, level: item.level, exam_tags: item.examTags ?? [], reviewed_by: item.reviewedBy,
      fields: {
        text: item.text, reading: item.reading, romanization: item.romanization, meaning: item.meaning, register: item.register,
        pitch: item.pitch, mnemonic: item.mnemonic, example: item.example, facets: item.facets,
      },
    })),
    units,
    lessons,
    exercises: allExercises.map(({ ex, lessonId, position }) => ({
      id: ex.id, lesson_id: lessonId, position, type: ex.type,
      payload: { lang: ex.lang, prompt: ex.prompt, payload: ex.payload }, targets: ex.targets,
    })),
    answerKeys: allExercises.map(({ ex }) => ({ exercise_id: ex.id, answer_key: ex.answerKey })),
  };
}
