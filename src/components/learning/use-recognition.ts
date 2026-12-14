"use client";

import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import type { SpeechLang } from "./use-speech";

/**
 * Reconhecimento de fala do navegador (Web Speech API, `SpeechRecognition`). Funciona no Chrome e
 * no Edge; o áudio vai ao serviço do navegador (Google ou Microsoft), nunca ao servidor do Kotono.
 * Em outros navegadores `supported` é false e a interface oferece a gravação para comparar.
 */

const BCP47: Record<SpeechLang, string> = { ja: "ja-JP", ko: "ko-KR" };

type RecognitionResultList = ArrayLike<ArrayLike<{ transcript: string }>>;
type RecognitionLike = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((e: { results: RecognitionResultList }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
};
type RecognitionCtor = new () => RecognitionLike;

function getCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

const noop = () => () => {};

/** Falha do reconhecimento, separada do conteúdo da fala: nunca é "erro de pronúncia". */
export type RecognitionFailure = "denied" | "failed";
export type RecognitionOutcome = { transcripts: string[] } | { failure: RecognitionFailure };

export function useRecognition(lang: SpeechLang) {
  const supported = useSyncExternalStore(noop, () => getCtor() !== null, () => false);
  const [listening, setListening] = useState(false);
  const current = useRef<RecognitionLike | null>(null);

  const listen = useCallback(
    () =>
      new Promise<RecognitionOutcome>((resolve) => {
        const Ctor = getCtor();
        if (!Ctor) return resolve({ failure: "failed" });
        current.current?.abort();
        const rec = new Ctor();
        rec.lang = BCP47[lang];
        rec.interimResults = false;
        rec.continuous = false;
        rec.maxAlternatives = 5;
        let outcome: RecognitionOutcome = { transcripts: [] };
        rec.onresult = (e) => {
          const transcripts: string[] = [];
          for (let i = 0; i < e.results.length; i++) {
            const alternatives = e.results[i];
            for (let j = 0; j < alternatives.length; j++) transcripts.push(alternatives[j].transcript);
          }
          outcome = { transcripts };
        };
        rec.onerror = (e) => {
          // "no-speech" e "aborted" não são falhas do aparelho: contam como nada ouvido.
          if (e.error === "not-allowed" || e.error === "service-not-allowed") outcome = { failure: "denied" };
          else if (e.error !== "no-speech" && e.error !== "aborted") outcome = { failure: "failed" };
        };
        rec.onend = () => {
          current.current = null;
          setListening(false);
          resolve(outcome);
        };
        current.current = rec;
        setListening(true);
        try {
          rec.start();
        } catch {
          current.current = null;
          setListening(false);
          resolve({ failure: "failed" });
        }
      }),
    [lang],
  );

  const stop = useCallback(() => current.current?.stop(), []);

  return { supported, listening, listen, stop };
}

/** Consentimento para enviar a fala ao serviço do navegador, guardado no aparelho. */
const CONSENT_KEY = "kotono-speech-consent";
const consentListeners = new Set<() => void>();

export function setSpeechConsent(on: boolean) {
  if (on) localStorage.setItem(CONSENT_KEY, "yes");
  else localStorage.removeItem(CONSENT_KEY);
  consentListeners.forEach((l) => l());
}

export function useSpeechConsent() {
  return useSyncExternalStore(
    (l) => {
      consentListeners.add(l);
      return () => consentListeners.delete(l);
    },
    () => localStorage.getItem(CONSENT_KEY) === "yes",
    () => false,
  );
}
