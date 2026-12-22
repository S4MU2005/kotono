"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { claimPlayback, stopPlayback, type PlaybackEnd } from "./playback";

export type SpeechLang = "ja" | "ko";
const BCP47: Record<SpeechLang, string> = { ja: "ja-JP", ko: "ko-KR" };

function subscribe(onChange: () => void) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return () => {};
  window.speechSynthesis.addEventListener("voiceschanged", onChange);
  return () => window.speechSynthesis.removeEventListener("voiceschanged", onChange);
}

function voicesKey() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return "";
  return window.speechSynthesis
    .getVoices()
    .map((v) => v.lang)
    .join(",");
}

function findVoice(lang: SpeechLang) {
  const prefix = BCP47[lang].toLowerCase();
  const voices = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().replace("_", "-").startsWith(prefix.slice(0, 2)));
  return voices.find((v) => v.lang.toLowerCase().replace("_", "-") === prefix) ?? voices[0] ?? null;
}

// O Chrome pode descartar a fala em andamento (e nunca avisar o fim) se ninguém guardar a referência.
let live: SpeechSynthesisUtterance | null = null;

/** Fala com o fim avisado uma única vez, mesmo nas vozes que esquecem de disparar "end". */
function speakText(owner: object, lang: SpeechLang, text: string, rate: number, onEnd?: (reason: PlaybackEnd) => void) {
  if (!("speechSynthesis" in window)) {
    onEnd?.("failed");
    return;
  }
  let watchdog = 0;
  const playback = claimPlayback(
    owner,
    () => window.speechSynthesis.cancel(),
    (reason) => {
      window.clearTimeout(watchdog);
      onEnd?.(reason);
    },
  );
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = BCP47[lang];
  const voice = findVoice(lang);
  if (voice) utterance.voice = voice;
  utterance.rate = rate;
  utterance.onend = () => playback.finish("ended");
  utterance.onerror = () => playback.finish("failed");
  live = utterance;
  // Voz muda ou que não avisa o fim: se já parou de falar, segue em frente; se travou, desiste.
  watchdog = window.setTimeout(() => playback.finish(window.speechSynthesis.speaking ? "failed" : "ended"), 6000 + (text.length * 700) / rate);
  window.speechSynthesis.speak(live);
}

/**
 * Voz sintetizada do navegador (Web Speech API). A qualidade varia por aparelho;
 * `available` é false quando não há voz para o idioma, e a interface avisa.
 * `onEnd` diz como terminou; sair da tela para a fala começada por este hook.
 */
export function useSpeech(lang: SpeechLang) {
  const key = useSyncExternalStore(subscribe, voicesKey, () => "");
  const available = key.split(",").some((l) => l.toLowerCase().startsWith(lang));

  const [owner] = useState(() => ({}));

  useEffect(() => () => stopPlayback(owner), [owner]);

  const speak = useCallback(
    (text: string, rate = 1, onEnd?: (reason: PlaybackEnd) => void) => speakText(owner, lang, text, rate, onEnd),
    [lang, owner],
  );
  const stop = useCallback(() => stopPlayback(owner), [owner]);

  return { speak, stop, available, owner };
}
