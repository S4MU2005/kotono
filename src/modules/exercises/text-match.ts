import { disassemble } from "es-hangul";
import { toHiragana } from "wanakana";
import type { Language, LocalizedText, TextKey } from "@/modules/content/schema";
import { pickText } from "@/modules/i18n/content";
import type { InstructionLocale } from "@/modules/i18n/locales";

const PUNCTUATION = /[。、．，.,!?！？「」『』"'“”‘’…~〜・:;：；()（）]/g;

/** Normaliza uma resposta digitada para comparação. Não altera o sentido. */
export function normalizeAnswer(lang: Language, input: string): string {
  let s = input.normalize("NFKC").replace(PUNCTUATION, " ").trim().replace(/\s+/g, " ").toLowerCase();
  if (lang === "ja") {
    // Romaji e katakana viram hiragana; kanji passam intactos. Antes da unidade de katakana,
    // ブラジル e ぶらじる contam como a mesma resposta (limitação conhecida, rever na U2).
    s = toHiragana(s.replace(/ /g, ""), { passRomaji: false });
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

function matches(lang: Language, normalizedInput: string, pattern: string, ignoreSpaces = false) {
  const strip = (s: string) => (ignoreSpaces ? s.replace(/ /g, "") : s);
  const target = strip(normalizedInput);
  return expandPattern(pattern).some((variant) => strip(normalizeAnswer(lang, variant)) === target);
}

export type TextMatch =
  | { kind: "accepted"; note?: string }
  | { kind: "unnatural"; note: string }
  | { kind: "known_error"; tag: string; feedback: string }
  | { kind: "unknown" };


const SPACING_NOTE: Record<InstructionLocale, string> = {
  "pt-BR": "Atenção ao espaçamento: em coreano as palavras se separam assim: {model}",
  en: "Watch the spacing: in Korean the words are separated like this: {model}",
};

export function matchTextAnswer(lang: Language, input: string, key: TextKey, locale: InstructionLocale = "pt-BR"): TextMatch {
  const t = (text: LocalizedText) => pickText(text, locale);
  const normalized = normalizeAnswer(lang, input);
  if (!normalized) return { kind: "unknown" };

  if (key.accepted.some((p) => matches(lang, normalized, p))) return { kind: "accepted" };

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
