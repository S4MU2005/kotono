import type { Language } from "@/modules/content/schema";

/** Exercícios que qualquer visitante pode responder, sem conta. A action recusa todo o resto. */
export const DEMO_EXERCISE_IDS = [
  "ja.l1.u2.5.e6",
  "ko.l1.u2.2.e2",
  "ja.l1.u2.4.e5",
  "ko.l1.u1.6.e1",
  "ja.l1.u1.6.e27",
  "ko.l1.u2.4.e4",
] as const;
export type DemoExerciseId = (typeof DEMO_EXERCISE_IDS)[number];

type Pair = { text: string; meaning: { "pt-BR": string; en: string } };

type Material = {
  /** Exercício do topo e as três palavras de que ele precisa. */
  hero: { exercise: DemoExerciseId; words: { text: string; roman: string; place: "speaker" | "listener" | "far" }[] };
  /** Aula mostrada por dentro: a conversa, a primeira regra e um exercício dela. */
  lesson: { id: string; exercise: DemoExerciseId };
  /** Contraste do treino de erros; os pares repetem as frases do próprio contraste. */
  mistake: { exercise: DemoExerciseId; tag: string; pairs: [Pair, Pair] };
  reviewItem: string;
  /** Um exercício com variantes por trilha e a expressão que ele treina. */
  tracks: { exercise: string; item: string };
};

/** O que a página inicial mostra de /content. O teste confere que tudo existe nos dois idiomas. */
export const MATERIAL: Record<Language, Material> = {
  ja: {
    hero: {
      exercise: "ja.l1.u2.5.e6",
      words: [
        { text: "これ", roman: "kore", place: "speaker" },
        { text: "それ", roman: "sore", place: "listener" },
        { text: "あれ", roman: "are", place: "far" },
      ],
    },
    lesson: { id: "ja.l1.u2.4", exercise: "ja.l1.u2.4.e5" },
    mistake: {
      exercise: "ja.l1.u1.6.e27",
      tag: "particle.no_wa",
      pairs: [
        { text: "わたしの せんせい", meaning: { "pt-BR": "meu professor", en: "my teacher" } },
        { text: "わたしは せんせいです", meaning: { "pt-BR": "eu sou professor", en: "I am a teacher" } },
      ],
    },
    reviewItem: "ja.w.koohii",
    tracks: { exercise: "ja.l1.u1.3.e3", item: "ja.p.ohayou" },
  },
  ko: {
    hero: {
      exercise: "ko.l1.u2.2.e2",
      words: [
        { text: "이거", roman: "igeo", place: "speaker" },
        { text: "그거", roman: "geugeo", place: "listener" },
        { text: "저거", roman: "jeogeo", place: "far" },
      ],
    },
    lesson: { id: "ko.l1.u1.6", exercise: "ko.l1.u1.6.e1" },
    mistake: {
      exercise: "ko.l1.u2.4.e4",
      tag: "particle.e",
      pairs: [
        { text: "학교에 있어요", meaning: { "pt-BR": "está na escola", en: "is at school" } },
        { text: "학교가 있어요", meaning: { "pt-BR": "há uma escola", en: "there's a school" } },
      ],
    },
    reviewItem: "ko.w.haksaeng",
    tracks: { exercise: "ko.l1.u2.4.e6", item: "ko.p.eodiyeyo" },
  },
};

/**
 * Dias entre revisões, arredondados do agendador real (tests/unit/landing recalcula com `reviewMemory`).
 * Fixos aqui porque a página é pré-renderizada e o agendador lê o relógio.
 */
export const REVIEW_DAYS = {
  remembered: [5, 26, 92, 293],
  /** Mesmos dois primeiros passos; esqueceu na segunda revisão. O primeiro retorno é em cerca de 1 hora. */
  beforeMiss: [5, 26],
  afterMissHours: 1,
  afterMiss: [1, 2, 5],
};
