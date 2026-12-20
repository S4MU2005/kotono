import { describe, expect, it } from "vitest";
import { courses } from "../../../content";
import { buildPath, currentLessonId } from "@/server/learning/path";
import type { LessonProgress } from "@/server/learning/queries";

const ja = courses.find((c) => c.language === "ja")!;
const lessons = ja.units.flatMap((u) => u.lessons);
const done = (ids: string[], extra: [string, LessonProgress][] = []) =>
  new Map<string, LessonProgress>([...ids.map((id) => [id, { status: "completed", currentBlock: 0, mission: null }] as [string, LessonProgress]), ...extra]);

describe("buildPath", () => {
  it("aluno novo: a primeira aula é a atual e a seguinte fica bloqueada", () => {
    const [course] = buildPath([ja], new Map(), new Set(), "pt-BR");
    const first = course.units[0].lessons;
    expect(first[0].status).toBe("not_started");
    expect(first[1].status).toBe("locked");
    expect(currentLessonId(course)).toBe(lessons[0].id);
  });

  it("cada aula traz o caractere do selo, número e Missão sem número", () => {
    const [course] = buildPath([ja], new Map(), new Set(), "pt-BR");
    const unit = course.units[0];
    expect(unit.number).toBe(1);
    expect(unit.lessons[0].number).toBe("1.1");
    expect(unit.lessons[0].glyph.length).toBeGreaterThan(0);
    const mission = unit.lessons.find((l) => l.isMission)!;
    expect(mission.number).toBeNull();
    expect(mission.glyph).toBe("試");
  });

  it("depois de 3 aulas concluídas, a atual é a quarta; dominada vem do conjunto de domínio", () => {
    const ids = lessons.slice(0, 3).map((l) => l.id);
    const [course] = buildPath([ja], done(ids), new Set([ids[0]]), "pt-BR");
    const u1 = course.units[0].lessons;
    expect(u1.slice(0, 3).map((l) => l.status)).toEqual(["mastered", "completed", "completed"]);
    expect(currentLessonId(course)).toBe(lessons[3].id);
  });

  it("Missão concluída sem aprovação fica pendente sem prender a trilha (mesma regra do painel)", () => {
    const mission = lessons.find((l) => l.isAssessment)!;
    const before = lessons.slice(0, lessons.indexOf(mission)).map((l) => l.id);
    const progress = done(before, [[mission.id, { status: "completed", currentBlock: 0, mission: { startedAt: "2026-12-01T00:00:00Z" } }]]);
    const [course] = buildPath([ja], progress, new Set(), "pt-BR");
    const node = course.units.flatMap((u) => u.lessons).find((l) => l.id === mission.id)!;
    expect(node.missionPending).toBe(true);
    expect(currentLessonId(course)).toBe(lessons[lessons.indexOf(mission) + 1].id);
  });
});
