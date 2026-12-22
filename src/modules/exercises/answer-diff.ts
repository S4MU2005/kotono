import { disassemble } from "es-hangul";
import { toHiragana, toKatakana } from "wanakana";
import type { Language, TextKey } from "@/modules/content/schema";
import { expandPattern, isLongVowel, PUNCTUATION, similarity } from "./text-match";

export type DiffPart = { text: string; differs: boolean };

/** A resposta do aluno ao lado da resposta aceita mais parecida com ela. */
export type Comparison = {
  given: DiffPart[];
  expected: DiffPart[];
  /** false: as duas são diferentes demais (ou só muda o silabário) e nada fica marcado. */
  marked: boolean;
};

/** Abaixo disto, marcar as diferenças pintaria quase tudo e não ensinaria nada. */
const MIN_SIMILARITY = 0.5;

/** Texto para mostrar: sem pontuação e, no japonês, em kana mesmo que tenha sobrado romaji. */
function clean(lang: Language, text: string, script?: "katakana"): string {
  const s = text.normalize("NFKC").replace(PUNCTUATION, " ").trim().replace(/\s+/g, " ");
  if (lang === "ko") return s;
  const joined = s.replace(/ /g, "");
  if (!/[a-z]/i.test(joined)) return joined;
  return script ? toKatakana(joined.toLowerCase()) : toHiragana(joined.toLowerCase(), { convertLongVowelMark: false });
}

/** Custo de trocar um caractere pelo outro: 0 = equivalentes; sílabas coreanas parecidas custam menos. */
function substitution(lang: Language, a: string[], i: number, b: string[], j: number, script?: "katakana"): number {
  const x = a[i];
  const y = b[j];
  if (x === y) return 0;
  if (lang === "ko") {
    if (x.toLowerCase() === y.toLowerCase()) return 0;
    const jx = disassemble(x);
    const jy = new Set(disassemble(y));
    const shared = Array.from(jx).filter((c) => jy.has(c)).length;
    return shared > 0 ? 0.8 : 1;
  }
  if (script) return 1;
  const fold = (c: string) => toHiragana(c, { passRomaji: true, convertLongVowelMark: false });
  if (fold(x) === fold(y)) return 0;
  // こおひい e こうひい valem por こーひー: o alongamento nunca é marcado.
  return y === "ー" && j > 0 && isLongVowel(fold(x), fold(b[j - 1])) ? 0 : 1;
}

/** Alinha as duas respostas e marca, em cada uma, os caracteres sem par equivalente. */
function align(lang: Language, given: string, expected: string, script?: "katakana") {
  const a = Array.from(given).filter((c) => c !== " ");
  const b = Array.from(expected).filter((c) => c !== " ");
  const cost = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      cost[i][j] = Math.min(cost[i - 1][j] + 1, cost[i][j - 1] + 1, cost[i - 1][j - 1] + substitution(lang, a, i - 1, b, j - 1, script));
    }
  }
  const inGiven = a.map(() => true);
  const inExpected = b.map(() => true);
  let i = a.length;
  let j = b.length;
  while (i > 0 && j > 0) {
    const swap = substitution(lang, a, i - 1, b, j - 1, script);
    if (Math.abs(cost[i][j] - (cost[i - 1][j - 1] + swap)) < 1e-9) {
      if (swap === 0) inGiven[i - 1] = inExpected[j - 1] = false;
      i--;
      j--;
    } else if (Math.abs(cost[i][j] - (cost[i - 1][j] + 1)) < 1e-9) i--;
    else j--;
  }
  return { given: parts(given, inGiven), expected: parts(expected, inExpected) };
}

/** Junta caracteres vizinhos com a mesma marca. Espaços aparecem, mas nunca contam como diferença. */
function parts(text: string, differs: boolean[]): DiffPart[] {
  const out: DiffPart[] = [];
  let n = 0;
  for (const ch of Array.from(text)) {
    const flag = ch === " " ? false : differs[n++];
    const last = out.at(-1);
    if (last && last.differs === flag) last.text += ch;
    else out.push({ text: ch, differs: flag });
  }
  return out;
}

/**
 * "O que mudou": compara uma resposta não aceita com a aceita mais próxima, e não só com o modelo,
 * para não apontar como erro uma variante válida. Roda no servidor, junto da correção.
 */
export function compareAnswer(lang: Language, input: string, key: Pick<TextKey, "accepted" | "model" | "script">, { mark = true } = {}): Comparison {
  const whole = (given: string, expected: string): Comparison => ({
    given: [{ text: given, differs: false }],
    expected: [{ text: expected, differs: false }],
    marked: false,
  });
  const given = clean(lang, input, key.script);
  const shown = given || input.trim();
  if (!mark || !given) return whole(shown, key.model);

  let best = { text: key.model, score: similarity(lang, input, key.model) };
  for (const text of new Set(key.accepted.flatMap(expandPattern))) {
    const score = similarity(lang, input, text);
    if (score > best.score) best = { text, score };
    if (best.score === 1) break;
  }
  if (best.score < MIN_SIMILARITY) return whole(shown, key.model);
  const result = align(lang, given, clean(lang, best.text, key.script), key.script);
  const any = [...result.given, ...result.expected].some((p) => p.differs);
  return any ? { ...result, marked: true } : whole(shown, best.text);
}
