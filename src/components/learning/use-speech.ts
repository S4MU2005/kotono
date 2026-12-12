"use client";

import { useCallback, useSyncExternalStore } from "react";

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

/**
 * Voz sintetizada do navegador (Web Speech API). A qualidade varia por aparelho;
 * `available` é false quando não há voz para o idioma, e a interface avisa.
 */
export function useSpeech(lang: SpeechLang) {
  const key = useSyncExternalStore(subscribe, voicesKey, () => "");
  const available = key.split(",").some((l) => l.toLowerCase().startsWith(lang));

  const speak = useCallback(
    (text: string, rate = 1) => {
      if (!("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = BCP47[lang];
      const voice = findVoice(lang);
      if (voice) utterance.voice = voice;
      utterance.rate = rate;
      window.speechSynthesis.speak(utterance);
    },
    [lang],
  );

  return { speak, available };
}
