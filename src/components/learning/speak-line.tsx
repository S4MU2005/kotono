"use client";

import { useState } from "react";
import { useI18n } from "@/components/i18n/i18n-provider";
import { Button } from "@/components/ui/button";
import { compareSpeech, type SpeechCheck } from "@/modules/speech/compare";
import { setSpeechConsent, useRecognition, useSpeechConsent, type RecognitionFailure } from "./use-recognition";
import type { SpeechLang } from "./use-speech";

type Result = SpeechCheck | { kind: RecognitionFailure };

/**
 * Passo Speak de uma frase: o aluno fala, o reconhecimento do navegador transcreve e o Kotono
 * compara com a frase modelo. Mostra sempre o que foi entendido e nunca afirma erro de pronúncia.
 * Sem suporte no navegador, não aparece (o bloco mostra o aviso e a gravação).
 */
export function SpeakLine({ text, accept = [], lang }: { text: string; accept?: string[]; lang: SpeechLang }) {
  const { t } = useI18n();
  const { supported, listening, listen, stop } = useRecognition(lang);
  const consent = useSpeechConsent();
  const [asking, setAsking] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  if (!supported) return null;

  const run = async () => {
    setResult(null);
    const outcome = await listen();
    setResult("failure" in outcome ? { kind: outcome.failure } : compareSpeech(lang, [text, ...accept], outcome.transcripts));
  };

  const onClick = () => {
    if (listening) return stop();
    if (!consent) return setAsking(true);
    void run();
  };

  const s = t.lesson.speak;
  // O texto ouvido entra no meio da frase com o atributo de idioma da língua-alvo.
  const withHeard = (template: string, heard: string) => {
    const [before, after = ""] = template.split("{heard}");
    return (
      <>
        {before}
        <span lang={lang} className="font-bold">{heard}</span>
        {after}
      </>
    );
  };
  const message = (r: Result) => {
    switch (r.kind) {
      case "match":
      case "close":
      case "different":
        return withHeard(s[r.kind], r.heard);
      case "empty":
        return s.empty;
      case "denied":
        return s.denied;
      case "failed":
        return s.failed;
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <span>
        <button
          type="button"
          onClick={onClick}
          aria-pressed={listening}
          className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] border border-grid bg-sheet px-4 text-ai hover:border-ai aria-pressed:border-stamp aria-pressed:text-stamp"
        >
          <span aria-hidden>{listening ? "■" : "●"}</span> {listening ? s.listening : s.button}
        </button>
      </span>

      {asking ? (
        <div role="dialog" aria-label={s.consentTitle} className="paper-card flex max-w-prose flex-col gap-3 rounded-[var(--radius-panel)] border-l-4 border-ai p-4">
          <p className="font-bold">{s.consentTitle}</p>
          <p className="text-small">{s.consentText}</p>
          <div className="flex flex-wrap gap-3">
            <Button
              onClick={() => {
                setSpeechConsent(true);
                setAsking(false);
                void run();
              }}
            >
              {s.consentAccept}
            </Button>
            <Button variant="secondary" onClick={() => setAsking(false)}>
              {s.consentDecline}
            </Button>
          </div>
        </div>
      ) : null}

      <p role="status" className="max-w-prose text-small">
        {result ? (
          <span className={result.kind === "match" ? "text-success" : "text-ink"}>
            {result.kind === "match" ? <span aria-hidden>✓ </span> : null}
            {message(result)}
          </span>
        ) : null}
      </p>
    </div>
  );
}
