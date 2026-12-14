"use client";

import { useCallback, useEffect, useRef } from "react";
import { AUDIO_READY } from "@/modules/audio/ready";
import { textAudioPath } from "@/modules/audio/paths";
import { useSpeech, type SpeechLang } from "./use-speech";

export type AudioSource = { text?: string; src?: string };

/**
 * Toca o áudio pré-gerado (mesma voz em qualquer navegador) e, enquanto ele não existe para o
 * idioma, a voz do navegador. Se o arquivo falhar e houver texto, cai na voz do navegador.
 */
export function useAudio(lang: SpeechLang) {
  const { speak, available } = useSpeech(lang);
  const ready = AUDIO_READY[lang];
  const current = useRef<HTMLAudioElement | null>(null);

  useEffect(() => () => current.current?.pause(), []);

  const play = useCallback(
    ({ text, src }: AudioSource, rate = 1) => {
      current.current?.pause();
      const file = src ?? (ready && text ? textAudioPath(lang, text) : null);
      if (!file) {
        if (text) speak(text, rate);
        return;
      }
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      const audio = new Audio(file);
      audio.playbackRate = rate;
      audio.preservesPitch = true;
      current.current = audio;
      audio.play().catch(() => {
        if (text) speak(text, rate);
      });
    },
    [lang, ready, speak],
  );

  return { play, canPlay: ready || available, prerecorded: ready };
}
