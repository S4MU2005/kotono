import type { ExerciseDefinition } from "@/modules/content/schema";
import { exerciseAudioPath } from "@/modules/audio/paths";
import { AUDIO_READY } from "@/modules/audio/ready";

type AudioQuestionType = "audio_to_text" | "dictation";

/**
 * Áudio-pergunta no navegador: com o áudio pré-gerado, só o endereço do arquivo (o texto falado
 * é a resposta e fica no servidor). Sem o arquivo, o texto vai para a voz do navegador tocar.
 */
export type PublicAudio = { audioSrc: string; audioText?: undefined } | { audioText: string; audioSrc?: undefined };

type Public<T extends ExerciseDefinition> = T["type"] extends AudioQuestionType
  ? Pick<T, "id" | "type" | "lang" | "prompt"> & { payload: Omit<T["payload"], "audioText"> & PublicAudio }
  : Pick<T, "id" | "type" | "lang" | "prompt" | "payload">;

/** Versão do exercício que pode ir ao navegador: sem gabarito e sem alvos internos. */
export type PublicExercise = {
  [T in ExerciseDefinition as T["type"]]: Public<T>;
}[ExerciseDefinition["type"]];

export function publicExercise(ex: ExerciseDefinition, audioReady: Record<"ja" | "ko", boolean> = AUDIO_READY): PublicExercise {
  const { id, type, lang, prompt, payload } = ex;
  if ((ex.type === "audio_to_text" || ex.type === "dictation") && audioReady[ex.lang]) {
    const { audioText: _spoken, ...rest } = ex.payload;
    void _spoken;
    return { id, type, lang, prompt, payload: { ...rest, audioSrc: exerciseAudioPath(ex.lang, ex.id) } } as PublicExercise;
  }
  return { id, type, lang, prompt, payload } as PublicExercise;
}
