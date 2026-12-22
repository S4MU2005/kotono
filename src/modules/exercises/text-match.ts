import { disassemble } from "es-hangul";
import { toHiragana, toKatakana } from "wanakana";
import type { Language, LocalizedText, TextKey } from "@/modules/content/schema";
import { pickText } from "@/modules/i18n/content";
import type { InstructionLocale } from "@/modules/i18n/locales";

export const PUNCTUATION = /[。、．，.,!?！？「」『』"'“”‘’…~〜・:;：；()（）]/g;

/** Normaliza uma resposta digitada para comparação. Não altera o sentido. */
export function normalizeAnswer(lang: Language, input: string): string {
  let s = input.normalize("NFKC").replace(PUNCTUATION, " ").trim().replace(/\s+/g, " ").toLowerCase();
  if (lang === "ja") {
    // Romaji e katakana viram hiragana; kanji passam intactos e o ー é mantido. Quando o exercício
    // cobra katakana (`script` no gabarito), matchTextAnswer usa a comparação estrita.
    s = toHiragana(s.replace(/ /g, ""), { passRomaji: false, convertLongVowelMark: false });
  }
  return s;
}

/** Expande um padrão com trechos `(opcionais)` e `{alternativa|outra}` em todas as frases possíveis. */
export function expandPattern(pattern: string): string[] {
  const match = /\(([^()]*)\)|\{([^{}]*)\}/.exec(pattern);
  if (!match) return [pattern];
  const before = pattern.slice(0, match.index);
  const after = pattern.slice(match.index + match[0].length);
  const choices = match[1] !== undefined ? [match[1], ""] : match[2].split("|");
  return choices.flatMap((choice) => expandPattern(before + choice + after));
}

const VOWEL_OF: Record<string, string> = {};
for (const [vowel, row] of Object.entries({
  あ: "あかさたなはまやらわがざだばぱぁゃ",
  い: "いきしちにひみりぎじぢびぴぃ",
  う: "うくすつぬふむゆるぐずづぶぷぅゅ",
  え: "えけせてねへめれげぜでべぺぇ",
  お: "おこそとのほもよろをごぞどぼぽぉょ",
})) {
  for (const ch of row) VOWEL_OF[ch] = vowel;
}

/** A vogal `ch`, depois do kana `before` (hiragana), alonga o som como o ー? */
export function isLongVowel(ch: string, before: string): boolean {
  const vowel = VOWEL_OF[before];
  return vowel !== undefined && (ch === vowel || (vowel === "お" && ch === "う") || (vowel === "え" && ch === "い"));
}

/** こーひー aceita também こおひい e こうひい: quem digita em hiragana alonga a vogal de outro jeito. */
function longVowelMatch(input: string, pattern: string): boolean {
  if (!pattern.includes("ー") || input.length !== pattern.length) return false;
  return Array.from(pattern).every((ch, i) => {
    if (input[i] === ch) return true;
    if (ch !== "ー" || i === 0) return false;
    return isLongVowel(input[i], pattern[i - 1]);
  });
}

/** Comparação que respeita o silabário: romaji vira katakana, hiragana continua hiragana. */
function strictKatakana(input: string): string {
  const s = input.normalize("NFKC").replace(PUNCTUATION, "").replace(/\s+/g, "").toLowerCase();
  return /[a-z]/.test(s) ? toKatakana(s) : s;
}

function matches(lang: Language, normalizedInput: string, pattern: string, ignoreSpaces = false) {
  const strip = (s: string) => (ignoreSpaces ? s.replace(/ /g, "") : s);
  const target = strip(normalizedInput);
  return expandPattern(pattern).some((variant) => {
    const expected = strip(normalizeAnswer(lang, variant));
    return expected === target || (lang === "ja" && longVowelMatch(target, expected));
  });
}

export type TextMatch =
  | { kind: "accepted"; note?: string }
  | { kind: "unnatural"; note: string }
  | { kind: "known_error"; tag: string; feedback: string }
  /** Palavra certa, silabário errado (hiragana onde se escreve katakana). */
  | { kind: "wrong_script"; feedback: string }
  | { kind: "unknown" };

const KATAKANA_NOTE: Record<InstructionLocale, string> = {
  "pt-BR": "A palavra está certa, mas ela se escreve em katakana.",
  en: "The word is right, but it's written in katakana.",
};


const SPACING_NOTE: Record<InstructionLocale, string> = {
  "pt-BR": "Atenção ao espaçamento: em coreano as palavras se separam assim: {model}",
  en: "Watch the spacing: in Korean the words are separated like this: {model}",
};

export function matchTextAnswer(lang: Language, input: string, key: TextKey, locale: InstructionLocale = "pt-BR"): TextMatch {
  const t = (text: LocalizedText) => pickText(text, locale);
  const normalized = normalizeAnswer(lang, input);
  if (!normalized) return { kind: "unknown" };

  if (key.script === "katakana") {
    const strict = strictKatakana(input);
    if (key.accepted.some((p) => expandPattern(p).some((v) => strictKatakana(v) === strict))) return { kind: "accepted" };
    if (key.accepted.some((p) => matches(lang, normalized, p))) return { kind: "wrong_script", feedback: KATAKANA_NOTE[locale] };
  } else if (key.accepted.some((p) => matches(lang, normalized, p))) {
    return { kind: "accepted" };
  }

  if (lang === "ko" && key.accepted.some((p) => matches(lang, normalized, p, true))) {
    return {
      kind: "accepted",
      note: SPACING_NOTE[locale].replace("{model}", key.model.replace(/[.。!?]$/, "")),
    };
  }

  for (const u of key.unnatural ?? []) {
    if (matches(lang, normalized, u.pattern)) return { kind: "unnatural", note: t(u.note) };
  }
  for (const e of key.knownErrors ?? []) {
    if (matches(lang, normalized, e.pattern)) return { kind: "known_error", tag: e.tag, feedback: t(e.feedback) };
  }
  return { kind: "unknown" };
}

function units(lang: Language, s: string): string[] {
  const n = normalizeAnswer(lang, s).replace(/ /g, "");
  return lang === "ko" ? Array.from(disassemble(n)) : Array.from(n);
}

function levenshtein(a: string[], b: string[]): number {
  const prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0];
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = tmp;
    }
  }
  return prev[b.length];
}

/** Semelhança de 0 a 1, por mora/caractere (japonês) ou por jamo (coreano). */
export function similarity(lang: Language, a: string, b: string): number {
  const ua = units(lang, a);
  const ub = units(lang, b);
  const longest = Math.max(ua.length, ub.length);
  if (longest === 0) return 1;
  return 1 - levenshtein(ua, ub) / longest;
}
