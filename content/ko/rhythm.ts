import type { RhythmStep } from "../rhythm";

const j = (...ids: string[]) => ids.map((id) => `ko.jamo.${id}`);

/** Ritmo "aprender fazendo" das aulas de coreano (unidade 1). Índices em `use` = blocos originais. */
export const koreanRhythm: Record<string, RhythmStep[]> = {
  "ko.l1.u1.1": [
    { use: 0 }, { chars: j("a", "eo", "o") }, { ex: [1, 3] },
    { chars: j("u", "eu", "i", "ieung") }, { use: 2 }, { ex: [2, 4] },
    { words: ["ko.w.ai", "ko.w.oi"] }, { ex: [5, 6] }, { use: 5 }, { use: 6 },
  ],
  "ko.l1.u1.2": [
    { chars: j("g", "n", "d", "r", "m") }, { ex: [1] },
    { chars: j("b", "s", "j", "h") }, { use: 1 }, { ex: [2] },
    { words: ["ko.w.namu", "ko.w.bada", "ko.w.moja", "ko.w.hama"] }, { ex: [3, 4, 5, 6] },
    { use: 4 },
  ],
  "ko.l1.u1.3": [
    { chars: j("ya", "yeo", "yo", "yu") }, { ex: [1] },
    { chars: j("ae", "e", "wa", "wo", "ui") }, { words: ["ko.w.uyu"] }, { ex: [5] },
    { words: ["ko.p.annyeong", "ko.p.gamsa", "ko.p.ne", "ko.p.aniyo", "ko.p.joesong"] }, { use: 2 }, { ex: [2, 3, 4, 6] },
    { use: 4 }, { use: 5 },
  ],
  "ko.l1.u1.4": [
    { chars: j("k", "t", "p", "ch") }, { ex: [4] },
    { chars: j("kk", "tt", "pp", "ss", "jj") }, { use: 2 },
    { words: ["ko.w.bul", "ko.w.pul", "ko.w.ppul", "ko.w.dal", "ko.w.ttal"] }, { ex: [1, 2, 3, 5] },
    { use: 5 }, { use: 6 },
  ],
  "ko.l1.u1.5": [
    { use: 0 }, { words: ["ko.w.chaek", "ko.w.haksaeng", "ko.w.hanguk"] }, { ex: [2, 3, 5, 6] },
    { use: 1 }, { words: ["ko.w.hangugeo", "ko.w.seonsaengnim"] }, { ex: [1, 4] },
    { use: 4 }, { use: 5 },
  ],
  "ko.l1.u1.6": [
    { words: ["ko.w.jeo", "ko.w.brazil-saram", "ko.w.hoesawon", "ko.w.uisa", "ko.w.ireum"] }, { use: 1 },
    { use: 2 }, { ex: [1, 2, 5] },
    { use: 3 }, { ex: [3, 4] },
    { ex: [6, 7, 8] }, { use: 5 },
  ],
  "ko.l1.u1.7": [
    { words: ["ko.p.mwoyeyo", "ko.w.ireum"] }, { use: 1 }, { use: 2 }, { ex: [3] },
    { use: 3 }, { ex: [1, 2] }, { use: 4 }, { ex: [4, 5, 6, 7] }, { use: 6 },
  ],
};
