import type { Language } from "@/modules/content/schema";

/**
 * Tabelas de escrita. O lugar de cada caractere vem do próprio caractere (nunca da ordem do
 * conteúdo nem da romanização: ぢ e じ se leem igual, mas moram em linhas diferentes).
 */

/** `item: null` = o caractere existe no idioma, mas ainda não está nas aulas. */
export type Slot<T> = { char: string; item: T | null };
/** `null` = lacuna de verdade: não existe caractere nessa posição (yi, ye, wi…). */
export type Row<T> = { id: string; label: string; labelIsTarget: boolean; cells: (Slot<T> | null)[]; items: T[] };
export type GroupId = "basic" | "dakuten" | "handakuten" | "small" | "long" | "families" | "sonorants" | "simpleVowels" | "combinedVowels" | "other";
export type Group<T> = { id: GroupId; columns: readonly string[]; rows: Row<T>[] };

type RowSpec = readonly [id: string, label: string, chars: string];
type GroupSpec = { id: GroupId; columns: readonly string[]; rows: readonly RowSpec[] };

/** Nos moldes, "." é lacuna. */
const VOWEL_COLUMNS = ["a", "i", "u", "e", "o"] as const;

const HIRAGANA: readonly GroupSpec[] = [
  {
    id: "basic",
    columns: VOWEL_COLUMNS,
    rows: [
      ["vowels", "", "あいうえお"],
      ["k", "k", "かきくけこ"],
      ["s", "s", "さしすせそ"],
      ["t", "t", "たちつてと"],
      ["n", "n", "なにぬねの"],
      ["h", "h", "はひふへほ"],
      ["m", "m", "まみむめも"],
      ["y", "y", "や.ゆ.よ"],
      ["r", "r", "らりるれろ"],
      ["w", "w", "わ...を"],
      ["final-n", "-n", "ん...."],
    ],
  },
  {
    id: "dakuten",
    columns: VOWEL_COLUMNS,
    rows: [
      ["g", "g", "がぎぐげご"],
      ["z", "z", "ざじずぜぞ"],
      ["d", "d", "だぢづでど"],
      ["b", "b", "ばびぶべぼ"],
    ],
  },
  { id: "handakuten", columns: VOWEL_COLUMNS, rows: [["p", "p", "ぱぴぷぺぽ"]] },
  {
    id: "small",
    columns: VOWEL_COLUMNS,
    rows: [
      ["small-y", "y", "ゃ.ゅ.ょ"],
      ["small-t", "t", "..っ.."],
    ],
  },
];

const toKatakana = (s: string) => s.replace(/[\u3041-\u3096]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));

const KATAKANA: readonly GroupSpec[] = [
  ...HIRAGANA.map((g) => ({ ...g, rows: g.rows.map(([id, label, chars]) => [id, label, toKatakana(chars)] as const) })),
  { id: "long", columns: [], rows: [["long", "", "ー"]] },
];

/** Colunas "plain", "aspirated", "tense", "simple" e "withY" são chaves de texto da interface. */
const HANGUL: readonly GroupSpec[] = [
  {
    id: "families",
    columns: ["plain", "aspirated", "tense"],
    rows: [
      ["g", "g", "ㄱㅋㄲ"],
      ["d", "d", "ㄷㅌㄸ"],
      ["b", "b", "ㅂㅍㅃ"],
      ["j", "j", "ㅈㅊㅉ"],
      ["s", "s", "ㅅ.ㅆ"],
    ],
  },
  { id: "sonorants", columns: [], rows: [["sonorants", "", "ㄴㄹㅁㅇㅎ"]] },
  {
    id: "simpleVowels",
    columns: ["simple", "withY"],
    rows: [
      ["a", "a", "ㅏㅑ"],
      ["eo", "eo", "ㅓㅕ"],
      ["o", "o", "ㅗㅛ"],
      ["u", "u", "ㅜㅠ"],
      ["ae", "ae", "ㅐㅒ"],
      ["e", "e", "ㅔㅖ"],
      ["eu", "eu", "ㅡ."],
      ["i", "i", "ㅣ."],
    ],
  },
  {
    id: "combinedVowels",
    columns: [],
    rows: [
      ["from-o", "ㅗ +", "ㅘㅙㅚ"],
      ["from-u", "ㅜ +", "ㅝㅞㅟ"],
      ["from-eu", "ㅡ +", "ㅢ"],
    ],
  },
];

export type Script = "hiragana" | "katakana" | "hangul";
const SPECS: Record<Script, readonly GroupSpec[]> = { hiragana: HIRAGANA, katakana: KATAKANA, hangul: HANGUL };

export const SCRIPTS: Record<Language, readonly Script[]> = { ja: ["hiragana", "katakana"], ko: ["hangul"] };

export function scriptOf(char: string): Script {
  if (/^[\u1100-\u11ff\u3130-\u318f\uac00-\ud7a3]/.test(char)) return "hangul";
  return /^[\u30a1-\u30fc]/.test(char) ? "katakana" : "hiragana";
}

/**
 * Distribui os caracteres do curso nas tabelas de uma escrita. Linhas sem nenhum caractere no curso
 * não aparecem. O que não couber em nenhuma linha vai para o grupo "other", para nada sumir da tela.
 */
export function scriptGroups<T extends { text: string }>(script: Script, all: readonly T[]): Group<T>[] {
  const left = new Set(all.filter((c) => scriptOf(c.text) === script));
  const byChar = new Map<string, T>();
  for (const c of left) if (!byChar.has(c.text)) byChar.set(c.text, c);

  const groups: Group<T>[] = [];
  for (const spec of SPECS[script]) {
    const rows: Row<T>[] = [];
    for (const [id, label, chars] of spec.rows) {
      const cells = Array.from(chars, (char) => (char === "." ? null : { char, item: byChar.get(char) ?? null }));
      const items = cells.flatMap((c) => (c?.item ? [c.item] : []));
      items.forEach((i) => left.delete(i));
      if (items.length > 0) rows.push({ id, label, labelIsTarget: scriptOf(label) === "hangul", cells, items });
    }
    if (rows.length > 0) groups.push({ id: spec.id, columns: spec.columns, rows });
  }
  if (left.size > 0) {
    const items = [...left];
    groups.push({ id: "other", columns: [], rows: [{ id: "other", label: "", labelIsTarget: false, cells: items.map((item) => ({ char: item.text, item })), items }] });
  }
  return groups;
}

/** Ordem de estudo: a da tabela, linha por linha. */
export const flatten = <T>(groups: readonly Group<T>[]): T[] => groups.flatMap((g) => g.rows.flatMap((r) => r.items));

/** Existem no idioma e na mesma linha de caracteres do curso, mas ainda sem aula (ex.: ヲ). */
export const notTaught = <T>(groups: readonly Group<T>[]): string[] =>
  groups.flatMap((g) => g.rows.flatMap((r) => r.cells.flatMap((c) => (c && !c.item ? [c.char] : []))));

/**
 * Quando dois caracteres da mesma escrita têm a mesma leitura (じ e ぢ, お e を), a leitura sozinha
 * não diz qual escrever: devolve a linha que desfaz a dúvida ("" = linha das vogais).
 */
export function rowHint<T extends { text: string; romanization?: string }>(groups: readonly Group<T>[], item: T): string | null {
  const same = flatten(groups).filter((c) => c.romanization === item.romanization);
  if (same.length < 2) return null;
  return groups.flatMap((g) => g.rows).find((r) => r.items.includes(item))?.label ?? null;
}
