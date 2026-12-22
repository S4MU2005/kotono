import type { Language } from "@/modules/content/schema";

const TARGET = /[\u3040-\u30ff\u3400-\u9fff\u1100-\u11ff\u3130-\u318f\uac00-\ud7af]/g;
const LATIN = /[a-zà-ÿ]/gi;

/**
 * `lang` de um texto que pode estar na língua-alvo, em romaji ou no idioma das explicações.
 * Só o texto escrito sobretudo em kana, kanji ou Hangul recebe a fonte e a voz da língua-alvo.
 */
export function textLang(text: string, lang: Language): Language | undefined {
  const target = text.match(TARGET)?.length ?? 0;
  const latin = text.match(LATIN)?.length ?? 0;
  return target > 0 && target >= latin ? lang : undefined;
}

const RUN = /[\u3040-\u30ff\u3400-\u9fff\u1100-\u11ff\u3130-\u318f\uac00-\ud7af〜～](?:[\u3000-\u30ff\u3400-\u9fff\u1100-\u11ff\u3130-\u318f\uac00-\ud7af〜～！？ ]*[\u3001-\u30ff\u3400-\u9fff\u1100-\u11ff\u3130-\u318f\uac00-\ud7af〜～！？])?/g;

const HANGUL = /[\u1100-\u11ff\u3130-\u318f\uac00-\ud7af]/;
const KANA = /[\u3040-\u30fa]/;

/** Divide uma explicação em trechos, separando os que estão em kana, kanji ou Hangul. */
export function textRuns(text: string, lang: Language): { text: string; lang?: Language }[] {
  const out: { text: string; lang?: Language }[] = [];
  let at = 0;
  for (const m of text.matchAll(RUN)) {
    if (m.index > at) out.push({ text: text.slice(at, m.index) });
    // Um exemplo do outro idioma ("como o は do japonês") usa a fonte dele, não a do curso.
    out.push({ text: m[0], lang: HANGUL.test(m[0]) ? "ko" : KANA.test(m[0]) ? "ja" : lang });
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push({ text: text.slice(at) });
  return out;
}
