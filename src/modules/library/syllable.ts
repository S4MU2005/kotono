import { assemble, romanize } from "es-hangul";

export const INITIALS = ["ㄱ", "ㄴ", "ㄷ", "ㄹ", "ㅁ", "ㅂ", "ㅅ", "ㅇ", "ㅈ", "ㅎ", "ㅋ", "ㅌ", "ㅍ", "ㅊ", "ㄲ", "ㄸ", "ㅃ", "ㅆ", "ㅉ"] as const;
export const VOWELS = ["ㅏ", "ㅓ", "ㅗ", "ㅜ", "ㅡ", "ㅣ", "ㅐ", "ㅔ", "ㅑ", "ㅕ", "ㅛ", "ㅠ", "ㅒ", "ㅖ", "ㅘ", "ㅙ", "ㅚ", "ㅝ", "ㅞ", "ㅟ", "ㅢ"] as const;
/** Finais de uma letra. ㄸ, ㅃ e ㅉ nunca ficam embaixo; os finais duplos (ㄳ, ㄺ…) ainda não estão nas aulas. */
export const FINALS = INITIALS.filter((c) => !["ㄸ", "ㅃ", "ㅉ"].includes(c));

/** Junta as letras num bloco. (`combineCharacter` do es-hangul erra com ㅘ, ㅢ e outras vogais compostas; `assemble` não.) */
export function syllable(initial: string, vowel: string, final = ""): string {
  return assemble(final ? [initial, vowel, final] : [initial, vowel]);
}

/** Onde a vogal fica: ao lado da consoante, embaixo dela, ou dos dois jeitos. */
export function vowelPlace(vowel: string): "right" | "below" | "around" {
  if ("ㅗㅛㅜㅠㅡ".includes(vowel)) return "below";
  return "ㅘㅙㅚㅝㅞㅟㅢ".includes(vowel) ? "around" : "right";
}

const FINAL_SOUNDS: [letters: string, sound: string][] = [
  ["ㄱㅋㄲ", "k"],
  ["ㄴ", "n"],
  ["ㄷㅌㅅㅆㅈㅊㅎ", "t"],
  ["ㄹ", "l"],
  ["ㅁ", "m"],
  ["ㅂㅍ", "p"],
  ["ㅇ", "ng"],
];

/** Som da letra quando fecha a sílaba: só existem sete. */
export const finalSound = (final: string): string | null => FINAL_SOUNDS.find(([letters]) => final !== "" && letters.includes(final))?.[1] ?? null;

/** Leitura do bloco sozinho: a consoante de baixo entra com um dos sete sons (es-hangul omite o ㅎ final). */
export const syllableReading = (initial: string, vowel: string, final = ""): string => romanize(syllable(initial, vowel)) + (finalSound(final) ?? "");
