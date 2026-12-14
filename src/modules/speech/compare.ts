import type { Language } from "@/modules/content/schema";
import { normalizeAnswer, similarity } from "@/modules/exercises/text-match";

/**
 * Resultado da comparação entre o que o reconhecimento de fala do navegador transcreveu e a
 * frase modelo. Mede se a fala foi **compreendida**, nunca a qualidade da pronúncia:
 * - `match`: uma das transcrições é a frase esperada;
 * - `close`: parecida (o reconhecimento pode ter errado uma parte);
 * - `different`: o reconhecimento entendeu outra coisa;
 * - `empty`: nada foi transcrito.
 */
export type SpeechCheck =
  | { kind: "match"; heard: string }
  | { kind: "close"; heard: string }
  | { kind: "different"; heard: string }
  | { kind: "empty" };

/** A partir desta semelhança (0..1), a transcrição conta como "perto". */
export const CLOSE_THRESHOLD = 0.75;

function key(lang: Language, s: string) {
  // O reconhecimento põe espaços e pontuação do seu jeito; eles não contam.
  return normalizeAnswer(lang, s).replace(/ /g, "");
}

/**
 * Compara as transcrições (alternativas do reconhecimento, da mais provável para a menos)
 * com as formas aceitas da frase (a frase modelo e as grafias alternativas, como 願 × ねが).
 */
export function compareSpeech(lang: Language, expected: readonly string[], transcripts: readonly string[]): SpeechCheck {
  const heard = transcripts.map((t) => t.trim()).filter((t) => t.length > 0);
  if (heard.length === 0) return { kind: "empty" };
  const targets = expected.map((e) => key(lang, e)).filter((e) => e.length > 0);

  for (const h of heard) {
    if (targets.includes(key(lang, h))) return { kind: "match", heard: h };
  }

  let best = { score: -1, heard: heard[0] };
  for (const h of heard) {
    for (const t of targets) {
      const score = similarity(lang, key(lang, h), t);
      if (score > best.score) best = { score, heard: h };
    }
  }
  return best.score >= CLOSE_THRESHOLD ? { kind: "close", heard: best.heard } : { kind: "different", heard: heard[0] };
}
