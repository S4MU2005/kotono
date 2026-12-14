"use client";

import { useI18n } from "@/components/i18n/i18n-provider";
import { useAudio } from "./use-audio";
import type { SpeechLang } from "./use-speech";

/** `text`: o que está na tela; `src`: arquivo de um áudio-pergunta (sem o texto no navegador). */
type Props = { text?: string; src?: string; lang: SpeechLang; label?: string; showSlow?: boolean };

/** Toca o áudio pré-gerado (ou a voz do navegador, enquanto ele não existe); "Devagar" toca a 0,75x. */
export function AudioButton({ text, src, lang, label, showSlow = false }: Props) {
  const { play, canPlay } = useAudio(lang);
  const { t } = useI18n();
  // Sem áudio possível: nada aqui; o aviso único fica no topo da aula (VoiceNotice).
  if (!canPlay || (!text && !src)) return null;
  return (
    <span className="inline-flex gap-2">
      <button
        type="button"
        onClick={() => play({ text, src })}
        className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] border border-grid bg-sheet px-4 text-ai hover:border-ai"
      >
        <span aria-hidden>▶</span> {label ?? t.exercise.listen}
      </button>
      {showSlow ? (
        <button
          type="button"
          onClick={() => play({ text, src }, 0.75)}
          className="inline-flex min-h-11 items-center rounded-[var(--radius-control)] border border-grid bg-sheet px-4 text-small text-ink-muted hover:border-ai"
        >
          {t.exercise.slow}
        </button>
      ) : null}
    </span>
  );
}

/** Aviso único quando o navegador não tem voz no idioma, com a solução. */
export function VoiceNotice({ lang }: { lang: SpeechLang }) {
  const { canPlay } = useAudio(lang);
  const { t, format } = useI18n();
  if (canPlay) return null;
  return (
    <p role="status" className="paper-card rounded-[var(--radius-panel)] border-l-4 border-review p-4 text-small">
      {format(t.exercise.noVoice, { language: t.exercise.voiceLanguage[lang] })}
    </p>
  );
}
