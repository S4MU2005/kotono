import type { Facet, LearningItem, LocalizedText } from "../src/modules/content/schema";

/** Texto em português; o inglês da unidade 1 vem de content/en/unit-01.ts (aplicado em content/index.ts). */
export const L = (pt: string): LocalizedText => ({ "pt-BR": pt });

/** Só português (string) ou [português, inglês]. */
export type Gloss = string | readonly [pt: string, en: string];
const G = (g: Gloss): LocalizedText => (typeof g === "string" ? L(g) : { "pt-BR": g[0], en: g[1] });

const CHAR_FACETS: Facet[] = ["reading", "writing", "listening"];
const WORD_FACETS: Facet[] = ["meaning_recognition", "meaning_recall", "reading", "listening", "writing"];
const PHRASE_FACETS: Facet[] = ["meaning_recognition", "meaning_recall", "listening", "usage"];
const GRAMMAR_FACETS: Facet[] = ["usage", "meaning_recognition"];

type Lang = "ja" | "ko";

export function char(
  language: Lang,
  id: string,
  text: string,
  romanization: string,
  mnemonic?: Gloss,
): LearningItem {
  return {
    id,
    language,
    kind: language === "ja" ? "kana" : "jamo",
    text,
    romanization,
    meaning: G([`som ${romanization}`, `sound ${romanization}`]),
    mnemonic: mnemonic ? G(mnemonic) : undefined,
    level: 1,
    facets: CHAR_FACETS,
    examTags: [language === "ja" ? "jlpt-n5" : "topik-1"],
    reviewedBy: null,
  };
}

export function word(
  language: Lang,
  id: string,
  text: string,
  meaning: Gloss,
  opts: {
    reading?: string;
    romanization?: string;
    register?: LearningItem["register"];
    example?: { text: string; translation: Gloss };
    /** Ex.: palavras em katakana antes da unidade de katakana não treinam escrita. */
    facets?: Facet[];
  } = {},
): LearningItem {
  return {
    id,
    language,
    kind: "word",
    text,
    reading: opts.reading,
    romanization: opts.romanization,
    meaning: G(meaning),
    register: opts.register,
    example: opts.example ? { text: opts.example.text, translation: G(opts.example.translation) } : undefined,
    level: 1,
    facets: opts.facets ?? WORD_FACETS,
    examTags: [language === "ja" ? "jlpt-n5" : "topik-1"],
    reviewedBy: null,
  };
}

export function phrase(
  language: Lang,
  id: string,
  text: string,
  meaning: Gloss,
  opts: { romanization?: string; register?: LearningItem["register"] } = {},
): LearningItem {
  return {
    id,
    language,
    kind: "phrase",
    text,
    romanization: opts.romanization,
    meaning: G(meaning),
    register: opts.register,
    level: 1,
    facets: PHRASE_FACETS,
    examTags: [language === "ja" ? "jlpt-n5" : "topik-1"],
    reviewedBy: null,
  };
}

export function grammar(language: Lang, id: string, text: string, meaning: Gloss): LearningItem {
  return {
    id,
    language,
    kind: "grammar_point",
    text,
    meaning: G(meaning),
    level: 1,
    facets: GRAMMAR_FACETS,
    examTags: [language === "ja" ? "jlpt-n5" : "topik-1"],
    reviewedBy: null,
  };
}
