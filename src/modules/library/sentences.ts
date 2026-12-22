import type { LearningItem, Lesson } from "@/modules/content/schema";

/**
 * Frases das aulas em que uma palavra aparece. Prefere deixar de achar a achar errado: a palavra
 * precisa começar o bloco (os textos têm espaço entre os blocos) e o que vem depois dela só pode ser
 * uma partícula ou forma de "ser" desta lista. Não procura pedaços soltos: に está em こんにちは,
 * 책 está em 책상, e nenhum dos dois é a palavra.
 */

export type Sentence<T> = { text: string; romanization?: string; translation: T; lessonId: string };
export type SentenceMatch = { start: number; end: number };

type Token = { text: string; start: number };

const PUNCTUATION = "。．、，！？!?.,「」…";
const TOKEN = new RegExp(`[^\\s${PUNCTUATION}]+`, "gu");
const tokenize = (text: string): Token[] => [...text.matchAll(TOKEN)].map((m) => ({ text: m[0], start: m.index }));

/** Frase de verdade: termina com pontuação e não é lista nem comparação ("불 / 풀", "한국어 → [한구거]"). */
export const isSentence = (text: string): boolean => /[。．！？!?.]\s*$/u.test(text) && !/[/→[\]・]/u.test(text);

const JA_SUFFIXES = new Set([
  "", "は", "が", "を", "に", "で", "と", "も", "の", "へ", "か", "や", "から", "まで",
  "です", "ですか", "ですね", "でした", "じゃないです", "じゃないですか", "ではありません",
]);
/** Depois de um número, に e ご são outros números (じゅうに = 12): só vale o número sozinho. */
const JA_NUMBERS = new Set(["いち", "に", "さん", "よん", "ご", "ろく", "なな", "はち", "きゅう", "じゅう", "ひゃく", "せん"]);
const JA_NUMBER_END = /(?:いち|に|さん|よ|ご|ろく|なな|はち|きゅう|じゅう|[ひびぴ]ゃく|[せぜ]ん|まん)$/u;

const KO_ANY = ["", "에", "에서", "도", "만", "의", "하고", "부터", "까지", "입니다", "입니까"];
const KO_CLOSED = new Set([...KO_ANY, "이", "은", "을", "과", "으로", "이에요"]);
const KO_OPEN = new Set([...KO_ANY, "가", "는", "를", "와", "로", "예요"]);
const KO_NUMBERS = new Set(["일", "이", "삼", "사", "오", "육", "칠", "팔", "구", "십", "공", "백"]);
const KO_COUNTER = /^(?:층|호|번|월|분|원)/u;

const hasFinal = (word: string) => {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  return code >= 0 && code < 11172 && code % 28 !== 0;
};

const span = (tokens: Token[], i: number, count: number, lastLength: number): SentenceMatch => ({
  start: tokens[i].start,
  end: tokens[i + count - 1].start + lastLength,
});

function matchTokens(tokens: Token[], words: string[], suffixOk: (rest: string, last: string, next: Token | undefined) => boolean): SentenceMatch | null {
  for (let i = 0; i + words.length <= tokens.length; i++) {
    const last = words[words.length - 1];
    const end = tokens[i + words.length - 1].text;
    if (words.slice(0, -1).every((w, k) => tokens[i + k].text === w) && end.startsWith(last) && suffixOk(end.slice(last.length), last, tokens[i + words.length])) {
      return span(tokens, i, words.length, last.length);
    }
  }
  return null;
}

type Item = Pick<LearningItem, "text" | "kind" | "language">;

/** Itens que se colam ao fim de outra palavra: 〜えん depois de número, 〜じん depois de um país do curso, 〜を おねがいします. */
function matchAttached(tokens: Token[], tail: string[], words: ReadonlySet<string>): SentenceMatch | null {
  const [first, ...rest] = tail;
  for (let i = 0; i + tail.length <= tokens.length; i++) {
    const token = tokens[i];
    if (rest.length > 0) {
      if (token.text.length > first.length && token.text.endsWith(first) && rest.every((w, k) => tokens[i + 1 + k].text === w)) {
        return { start: token.start + token.text.length - first.length, end: tokens[i + rest.length].start + rest[rest.length - 1].length };
      }
      continue;
    }
    const at = token.text.lastIndexOf(first);
    if (at <= 0 || !JA_SUFFIXES.has(token.text.slice(at + first.length))) continue;
    const stem = token.text.slice(0, at);
    if (first === "えん" ? JA_NUMBER_END.test(stem) : words.has(stem)) return { start: token.start + at, end: token.start + at + first.length };
  }
  return null;
}

/** Onde o item aparece na frase, ou null. `words`: palavras do curso, para reconhecer o que vem antes de 〜じん. */
export function findInSentence(item: Item, sentence: string, words: ReadonlySet<string> = new Set()): SentenceMatch | null {
  // Pontos de gramática e letras não são palavras a procurar no texto.
  if (item.kind !== "word" && item.kind !== "phrase") return null;
  const tokens = tokenize(sentence);
  if (item.text.startsWith("〜")) return matchAttached(tokens, tokenize(item.text.slice(1)).map((t) => t.text), words);
  const parts = tokenize(item.text).map((t) => t.text);
  if (parts.length === 0) return null;
  // Frases feitas aparecem inteiras.
  if (item.kind === "phrase") return matchTokens(tokens, parts, (rest) => rest === "");
  if (item.language === "ja") {
    return matchTokens(tokens, parts, (rest, last) => (JA_NUMBERS.has(last) ? rest === "" : JA_SUFFIXES.has(rest)));
  }
  return matchTokens(tokens, parts, (rest, last, next) => {
    // 이 sozinho também é "este" e "sujeito": só é o número 2 antes de um contador (이 층).
    if (KO_NUMBERS.has(last)) return rest === "" && next !== undefined && KO_COUNTER.test(next.text);
    // 안 sozinho antes de verbo é "não"; "dentro" vem com partícula de lugar.
    if (last === "안") return rest === "에" || rest === "에서";
    return (hasFinal(last) ? KO_CLOSED : KO_OPEN).has(rest);
  });
}

const bare = (text: string) => tokenize(text).map((t) => t.text).join(" ");

/** Frases de diálogos e exemplos de gramática. Nunca de exercícios: ali elas podem ser a resposta. */
export function lessonSentences(lesson: Lesson): Sentence<Lesson["title"]>[] {
  return lesson.blocks.flatMap((b) => {
    const lines = b.kind === "dialogue" ? b.lines : b.kind === "grammar" ? b.examples.map((e) => ({ ...e, romanization: undefined })) : [];
    return lines.filter((l) => isSentence(l.text)).map((l) => ({ text: l.text, romanization: l.romanization, translation: l.translation, lessonId: lesson.id }));
  });
}

export const MAX_SENTENCES = 4;

/** Frases em que o item aparece, na ordem das aulas, sem repetir e sem a que é só o próprio item. */
export function sentencesFor<T>(item: Item, pool: readonly Sentence<T>[], words: ReadonlySet<string>, max = MAX_SENTENCES): (Sentence<T> & SentenceMatch)[] {
  const seen = new Set([bare(item.text)]);
  const out: (Sentence<T> & SentenceMatch)[] = [];
  for (const s of pool) {
    const key = bare(s.text);
    if (seen.has(key)) continue;
    const at = findInSentence(item, s.text, words);
    if (!at) continue;
    seen.add(key);
    out.push({ ...s, ...at });
    if (out.length === max) break;
  }
  return out;
}

/** Aulas em que o item é ensinado; sem apresentação própria (gramática), as que o resumem ou treinam. */
export function lessonsTeaching(itemId: string, lessons: readonly Lesson[]): Lesson[] {
  const intro = lessons.filter((l) => l.blocks.some((b) => (b.kind === "vocab_intro" || b.kind === "character_intro") && b.itemIds.includes(itemId)));
  if (intro.length > 0) return intro.slice(0, 1);
  const other =
    lessons.find((l) => l.blocks.some((b) => b.kind === "summary" && b.itemIds.includes(itemId))) ??
    lessons.find((l) => l.exercises.some((e) => e.targets.some((t) => t.itemId === itemId)));
  return other ? [other] : [];
}
