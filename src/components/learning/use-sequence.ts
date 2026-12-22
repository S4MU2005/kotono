"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PlaybackEnd } from "./playback";
import { useAudio } from "./use-audio";
import type { SpeechLang } from "./use-speech";

/** Respiro entre duas falas do diálogo. */
const GAP_MS = 350;

/** Toca uma lista de frases, uma depois da outra, dizendo qual está tocando. */
export function useSequence(texts: string[], lang: SpeechLang) {
  const { play, stop: stopAudio, canPlay } = useAudio(lang);
  const [playing, setPlaying] = useState<number | null>(null);
  /** "all" quando toca o diálogo inteiro, "one" quando repete uma frase. */
  const [mode, setMode] = useState<"all" | "one">("all");
  const run = useRef(0);

  useEffect(() => {
    const token = run;
    return () => {
      token.current += 1;
    };
  }, []);

  const start = useCallback(
    async (from: number, to: number, rate = 1) => {
      const id = ++run.current;
      setMode(from === to ? "one" : "all");
      for (let i = from; i <= to; i++) {
        setPlaying(i);
        const reason = await new Promise<PlaybackEnd>((resolve) => play({ text: texts[i] }, rate, resolve));
        if (run.current !== id) return;
        if (reason !== "ended") break;
        if (i < to) await new Promise((resolve) => setTimeout(resolve, GAP_MS));
        if (run.current !== id) return;
      }
      setPlaying(null);
    },
    [play, texts],
  );

  const stop = useCallback(() => {
    run.current += 1;
    stopAudio();
    setPlaying(null);
  }, [stopAudio]);

  return { playing, mode, start, stop, canPlay };
}
