"use client";

import { useSpeech, type SpeechLang } from "./use-speech";

type Props = { text: string; lang: SpeechLang; label?: string; showSlow?: boolean };

/** Toca o texto com a voz do navegador; "Devagar" toca a 0,75x. */
export function AudioButton({ text, lang, label = "Ouvir", showSlow = false }: Props) {
  const { speak, available } = useSpeech(lang);
  // Sem voz: nada aqui; o aviso único fica no topo da aula (VoiceNotice).
  if (!available) return null;
  return (
    <span className="inline-flex gap-2">
      <button
        type="button"
        onClick={() => speak(text)}
        className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] border border-grid bg-sheet px-4 text-ai hover:border-ai"
      >
        <span aria-hidden>▶</span> {label}
      </button>
      {showSlow ? (
        <button
          type="button"
          onClick={() => speak(text, 0.75)}
          className="inline-flex min-h-11 items-center rounded-[var(--radius-control)] border border-grid bg-sheet px-4 text-small text-ink-muted hover:border-ai"
        >
          Devagar
        </button>
      ) : null}
    </span>
  );
}

/** Aviso único quando o navegador não tem voz no idioma, com a solução. */
export function VoiceNotice({ lang }: { lang: SpeechLang }) {
  const { available } = useSpeech(lang);
  if (available) return null;
  return (
    <p role="status" className="paper-card rounded-[var(--radius-panel)] border-l-4 border-review p-4 text-small">
      Seu navegador não tem voz em {lang === "ja" ? "japonês" : "coreano"}, então o áudio fica desligado. No <strong>Microsoft Edge</strong> ou no{" "}
      <strong>Google Chrome</strong> ele funciona. Os exercícios de escuta podem ser pulados.
    </p>
  );
}
