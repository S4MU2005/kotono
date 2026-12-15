import type { ExerciseDefinition, LocalizedText } from "@/modules/content/schema";
import { exerciseAudioPath } from "@/modules/audio/paths";
import { AUDIO_READY } from "@/modules/audio/ready";
import { pickText } from "@/modules/i18n/content";
import type { InstructionLocale } from "@/modules/i18n/locales";
import { seededShuffle } from "./shuffle";

type AudioQuestionType = "audio_to_text" | "dictation";

/**
 * Áudio-pergunta no navegador: com o áudio pré-gerado, só o endereço do arquivo (o texto falado
 * é a resposta e fica no servidor). Sem o arquivo, o texto vai para a voz do navegador tocar.
 */
export type PublicAudio = { audioSrc: string; audioText?: undefined } | { audioText: string; audioSrc?: undefined };

/** Textos "string ou localizado" chegam ao navegador já como string, no idioma das explicações. */
type Plain<T> = string extends T ? Exclude<T, LocalizedText> : T extends (infer U)[] ? Plain<U>[] : T extends object ? { [K in keyof T]: Plain<T[K]> } : T;

type Public<T extends ExerciseDefinition> = Pick<T, "id" | "type" | "lang" | "prompt"> & {
  payload: T["type"] extends AudioQuestionType ? Omit<Plain<T["payload"]>, "audioText"> & PublicAudio : Plain<T["payload"]>;
  /** Silabário que o campo de resposta escreve. */
  script?: "katakana";
};

/** Versão do exercício que pode ir ao navegador: sem gabarito e sem alvos internos. */
export type PublicExercise = {
  [T in ExerciseDefinition as T["type"]]: Public<T>;
}[ExerciseDefinition["type"]];

type Options = { id: string; text: string | LocalizedText }[];

/**
 * Textos no idioma das explicações e opções em ordem embaralhada e estável. No conteúdo, a resposta
 * certa costuma ser escrita primeiro; sem isto, clicar sempre na primeira opção acertaria quase tudo.
 */
function publicPayload(ex: ExerciseDefinition, locale: InstructionLocale) {
  const plain = (t: string | LocalizedText) => (typeof t === "string" ? t : pickText(t, locale));
  const options = (list: Options, seed: string) => seededShuffle(list, seed).map((o) => ({ ...o, text: plain(o.text) }));
  switch (ex.type) {
    case "roleplay":
      return {
        ...ex.payload,
        turns: ex.payload.turns.map((turn, i) => (turn.speaker === "learner" ? { ...turn, options: options(turn.options, `${ex.id}:${i}`) } : turn)),
      };
    case "multiple_choice":
      return { ...ex.payload, question: plain(ex.payload.question), options: options(ex.payload.options, ex.id) };
    case "audio_to_text":
    case "character_recognition":
    case "register_choice":
      return { ...ex.payload, options: options(ex.payload.options, ex.id) };
    case "fill_blank":
      return ex.payload.options ? { ...ex.payload, options: seededShuffle(ex.payload.options, ex.id) } : ex.payload;
    case "match_pairs": {
      const side = (list: { id: string; text: string | LocalizedText; lang: string }[]) => list.map((x) => ({ ...x, text: plain(x.text) }));
      return { left: side(ex.payload.left), right: side(ex.payload.right) };
    }
    default:
      return ex.payload;
  }
}

export function publicExercise(
  ex: ExerciseDefinition,
  { locale = "pt-BR", audioReady = AUDIO_READY }: { locale?: InstructionLocale; audioReady?: Record<"ja" | "ko", boolean> } = {},
): PublicExercise {
  const { id, type, lang, prompt } = ex;
  const payload: Record<string, unknown> = { ...publicPayload(ex, locale) };
  if ((ex.type === "audio_to_text" || ex.type === "dictation") && audioReady[ex.lang]) {
    delete payload.audioText;
    payload.audioSrc = exerciseAudioPath(ex.lang, ex.id);
  }
  const script = "script" in ex.answerKey ? ex.answerKey.script : undefined;
  return { id, type, lang, prompt, payload, ...(script ? { script } : {}) } as unknown as PublicExercise;
}
