/**
 * Coreano — Nível 1, Unidade 2: "O que é isto? Onde fica?" (이거 뭐예요?).
 * Ver docs/KOREAN_CURRICULUM.md. STATUS: não revisado por falante nativo (reviewedBy: null).
 */
import type { Unit } from "../../src/modules/content/schema";
import { loc } from "../authoring";
import { koreanUnit2FirstLessons } from "./unit-02a";
import { koreanUnit2LastLessons } from "./unit-02b";

export const koreanUnit2: Unit = {
  id: "ko.l1.u2",
  position: 2,
  title: loc(["O que é isto? Onde fica? (이거 뭐예요?)", "What's this? Where is it? (이거 뭐예요?)"]),
  canDo: loc(["Perguntar o que é e onde fica, e entender andar, sala e telefone.", "Ask what something is and where it is, and understand floors, rooms and phone numbers."]),
  theme: "places",
  lessons: [...koreanUnit2FirstLessons, ...koreanUnit2LastLessons],
};
