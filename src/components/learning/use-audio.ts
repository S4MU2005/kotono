"use client";

import { useCallback } from "react";
import { AUDIO_READY } from "@/modules/audio/ready";
import { textAudioPath } from "@/modules/audio/paths";
import { claimPlayback, type PlaybackEnd } from "./playback";
import { useSpeech, type SpeechLang } from "./use-speech";

export type AudioSource = { text?: string; src?: string };

/**
 * Toca o áudio pré-gerado (mesma voz em qualquer navegador) e, enquanto ele não existe para o
 * idioma, a voz do navegador. Se o arquivo falhar e houver texto, cai na voz do navegador.
 * `onEnd` avisa como terminou, uma única vez; ao sair da tela, o que este hook tocava para.
 */
export function useAudio(lang: SpeechLang) {
  const { speak, stop, available, owner } = useSpeech(lang);
  const ready = AUDIO_READY[lang];

  const play = useCallback(
    ({ text, src }: AudioSource, rate = 1, onEnd?: (reason: PlaybackEnd) => void) => {
      const file = src ?? (ready && text ? textAudioPath(lang, text) : null);
      if (!file) {
        if (text) speak(text, rate, onEnd);
        else onEnd?.("failed");
        return;
      }
      const audio = new Audio(file);
      audio.playbackRate = rate;
      audio.preservesPitch = true;
      let handedOver = false;
      const playback = claimPlayback(
        owner,
        () => audio.pause(),
        (reason) => {
          if (!handedOver) onEnd?.(reason);
        },
      );
      const fallback = () => {
        // Parar o áudio também rejeita play(): só cai na voz do navegador quem ainda está tocando.
        if (!playback.active()) return;
        handedOver = Boolean(text);
        playback.finish("failed");
        if (text) speak(text, rate, onEnd);
      };
      audio.onended = () => playback.finish("ended");
      audio.onerror = fallback;
      audio.play().catch(fallback);
    },
    [lang, owner, ready, speak],
  );

  return { play, stop, canPlay: ready || available, prerecorded: ready };
}
