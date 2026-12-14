import type { RhythmStep } from "../rhythm";

const k = (...ids: string[]) => ids.map((id) => `ja.kana.${id}`);

/** Ritmo "aprender fazendo" das aulas de japonês (unidade 1). Índices em `use` = blocos originais. */
export const japaneseRhythm: Record<string, RhythmStep[]> = {
  "ja.l1.u1.1": [{ use: 0 }, { chars: k("a", "i", "u") }, { ex: [1, 3] }, { chars: k("e", "o") }, { ex: [2, 6, 5] }, { ex: [4] }, { use: 3 }, { use: 4 }],
  "ja.l1.u1.2": [
    { chars: k("ka", "ki", "ku", "ke", "ko") }, { ex: [1] },
    { chars: k("sa", "shi", "su", "se", "so") }, { ex: [2, 3] },
    { words: ["ja.w.asa", "ja.w.isu", "ja.w.kasa", "ja.w.sushi"] }, { ex: [4, 5, 6, 7] },
    { use: 4 },
  ],
  "ja.l1.u1.3": [
    { chars: k("ta", "chi", "tsu", "te", "to") }, { ex: [1] },
    { chars: k("na", "ni", "nu", "ne", "no") }, { ex: [2] },
    { words: ["ja.p.ohayou", "ja.p.konnichiwa", "ja.p.konbanwa"] }, { use: 3 }, { ex: [3, 4, 6] },
    { words: ["ja.p.arigatou", "ja.p.sumimasen"] }, { ex: [5, 7] },
    { use: 5 }, { use: 6 },
  ],
  "ja.l1.u1.4": [
    { chars: k("ha", "hi", "fu", "he", "ho") }, { ex: [1] },
    { chars: k("ma", "mi", "mu", "me", "mo") },
    { chars: k("wa", "wo", "n") }, { ex: [2] },
    { words: ["ja.p.hajimemashite", "ja.p.yoroshiku", "ja.w.watashi"] }, { use: 3 },
    { use: 4 }, { ex: [3, 4] },
    { ex: [5, 6, 7, 8] }, { use: 6 }, { use: 7 },
  ],
  "ja.l1.u1.5": [
    { chars: k("ya", "yu", "yo", "ra", "ri", "ru", "re", "ro") }, { ex: [1] },
    { use: 1 }, { chars: k("ga", "ji", "ba", "pa") }, { ex: [2] },
    { words: ["ja.w.nihon", "ja.w.burajiru", "ja.w.jin"] }, { use: 5 }, { ex: [3, 5] },
    { use: 4 }, { ex: [4, 6, 7, 8] }, { use: 7 },
  ],
  "ja.l1.u1.6": [
    { words: ["ja.w.gakusei", "ja.w.kaishain", "ja.w.sensei"] }, { ex: [1] },
    { use: 1 }, { use: 2 }, { ex: [2] },
    { use: 3 }, { ex: [3, 4] },
    { words: ["ja.w.nihongo", "ja.p.hai", "ja.p.iie", "ja.p.soudesuka"] }, { use: 4 }, { ex: [6, 5, 7, 8] },
    { use: 6 },
  ],
  "ja.l1.u1.7": [{ use: 0 }, { use: 1 }, { ex: [5, 1] }, { ex: [4, 6, 3, 2, 7] }, { use: 3 }],
};
