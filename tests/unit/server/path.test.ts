import { describe, expect, it } from "vitest";
import { catalog } from "@/server/content/catalog";
import { buildPath, currentLesson, pendingMission } from "@/server/learning/path";
import type { LessonProgress } from "@/server/learning/queries";

const ja = catalog.course("ja")!;
const done: LessonProgress = { status: "completed", currentBlock: 0, mission: null };
const progress = (...ids: string[]) => new Map(ids.map((id) => [id, done]));
const states = (map: Map<string, LessonProgress>, mastered = new Set<string>()) =>
  new Map(buildPath(ja, map, mastered, "pt-BR").units.flatMap((u) => u.lessons).map((l) => [l.id, l.state]));

describe("trilha", () => {
  it("aluno novo: a primeira aula é a da vez e o resto está fechado", () => {
    const s = states(new Map());
    expect(s.get("ja.l1.u1.1")).toBe("current");
    expect([...s.values()].filter((x) => x === "locked")).toHaveLength(s.size - 1);
  });

  it("só a aula da vez leva a prévia, sem gabarito", () => {
    const path = buildPath(ja, progress("ja.l1.u1.1"), new Set(), "pt-BR");
    expect(path.units.flatMap((u) => u.lessons).filter((l) => l.preview).map((l) => l.id)).toEqual(["ja.l1.u1.2"]);
    expect(JSON.stringify(path)).not.toContain("answerKey");
  });

  it("depois da última aula, a Missão é a da vez e a unidade 2 também abre", () => {
    const s = states(progress(...[1, 2, 3, 4, 5, 6, 7].map((n) => `ja.l1.u1.${n}`)));
    expect(s.get("ja.l1.u1.a")).toBe("current");
    expect(s.get("ja.l1.u2.1")).toBe("open");
    expect(s.get("ja.l1.u2.2")).toBe("locked");
  });

  it("Missão feita sem passar: pendente, sem carimbo, e a trilha segue", () => {
    const map = progress(...[1, 2, 3, 4, 5, 6, 7].map((n) => `ja.l1.u1.${n}`), "ja.l1.u1.a");
    expect(states(map).get("ja.l1.u1.a")).toBe("mission_pending");
    expect(currentLesson(ja, map)?.lesson.id).toBe("ja.l1.u2.1");
    expect(pendingMission(ja, map)?.id).toBe("ja.l1.u1.a");
    expect(buildPath(ja, map, new Set(), "pt-BR").units[0].stamped).toBe(7);
  });

  it("aulas fora de ordem: a Missão aberta aparece mesmo com aulas anteriores por fazer", () => {
    const map = progress("ja.l1.u1.7", "ja.l1.u1.a");
    expect(states(map).get("ja.l1.u1.1")).toBe("current");
    expect(states(map).get("ja.l1.u1.a")).toBe("mission_pending");
  });

  it("aula dominada", () => expect(states(progress("ja.l1.u1.1"), new Set(["ja.l1.u1.1"])).get("ja.l1.u1.1")).toBe("mastered"));
});
