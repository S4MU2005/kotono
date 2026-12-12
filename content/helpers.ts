import type { Facet, LearningItem, LocalizedText } from "../src/modules/content/schema";

/** Texto em português (interface pt-BR). */
export const L = (pt: string): LocalizedText => ({ "pt-BR": pt });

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
  mnemonic?: string,
): LearningItem {
  return {
    id,
    language,
    kind: language === "ja" ? "kana" : "jamo",
    text,
    romanization,
    meaning: L(`som ${romanization}`),
    mnemonic: mnemonic ? L(mnemonic) : undefined,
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
  meaning: string,
  opts: {
    reading?: string;
    romanization?: string;
    register?: LearningItem["register"];
    example?: { text: string; translation: string };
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
    meaning: L(meaning),
    register: opts.register,
    example: opts.example ? { text: opts.example.text, translation: L(opts.example.translation) } : undefined,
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
  meaning: string,
  opts: { romanization?: string; register?: LearningItem["register"] } = {},
): LearningItem {
  return {
    id,
    language,
    kind: "phrase",
    text,
    romanization: opts.romanization,
    meaning: L(meaning),
    register: opts.register,
    level: 1,
    facets: PHRASE_FACETS,
    examTags: [language === "ja" ? "jlpt-n5" : "topik-1"],
    reviewedBy: null,
  };
}

export function grammar(language: Lang, id: string, text: string, meaning: string): LearningItem {
  return {
    id,
    language,
    kind: "grammar_point",
    text,
    meaning: L(meaning),
    level: 1,
    facets: GRAMMAR_FACETS,
    examTags: [language === "ja" ? "jlpt-n5" : "topik-1"],
    reviewedBy: null,
  };
}
