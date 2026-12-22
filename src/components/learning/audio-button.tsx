"use client";

import { Snail, Volume2 } from "lucide-react";
import { useState } from "react";
import { useI18n } from "@/components/i18n/i18n-provider";
import { useAudio } from "./use-audio";
import type { SpeechLang } from "./use-speech";

/** `text`: o que está na tela; `src`: arquivo de um áudio-pergunta (sem o texto no navegador). */
type Props = {
  text?: string;
  src?: string;
  lang: SpeechLang;
  label?: string;
  showSlow?: boolean;
  /** Só o ícone (o rótulo continua para leitores de tela), para listas densas. */
  compact?: boolean;
};

const BASE =
  "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-[var(--radius-control)] border bg-sheet text-ai transition-colors hover:border-ai";

/** Toca o áudio pré-gerado (ou a voz do navegador, enquanto ele não existe); "Devagar" toca a 0,75x. */
export function AudioButton({ text, src, lang, label, showSlow = false, compact = false }: Props) {
  const { play, canPlay } = useAudio(lang);
  const { t } = useI18n();
  const [playing, setPlaying] = useState<"normal" | "slow" | null>(null);
  // Sem áudio possível: nada aqui; o aviso único fica no topo da aula (VoiceNotice).
  if (!canPlay || (!text && !src)) return null;
  const start = (speed: "normal" | "slow") => {
    // Tocar de novo encerra o anterior antes de marcar este.
    play({ text, src }, speed === "slow" ? 0.75 : 1, () => setPlaying(null));
    setPlaying(speed);
  };
  const look = (speed: "normal" | "slow") => `${BASE} ${playing === speed ? "border-ai" : "border-grid"} ${compact ? "px-2.5" : "px-4"}`;
  return (
    <span className="inline-flex gap-2">
      <button type="button" onClick={() => start("normal")} aria-label={compact ? (label ?? t.exercise.listen) : undefined} className={look("normal")}>
        <Volume2 aria-hidden className={`size-5 ${playing === "normal" ? "animate-pulse" : ""}`} />
        {compact ? null : (label ?? t.exercise.listen)}
      </button>
      {showSlow ? (
        <button type="button" onClick={() => start("slow")} aria-label={compact ? t.exercise.slow : undefined} className={look("slow")}>
          <Snail aria-hidden className={`size-5 ${playing === "slow" ? "animate-pulse" : ""}`} />
          {compact ? null : t.exercise.slow}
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
    <p role="status" className="max-w-prose border-l-4 border-review pl-4 text-small text-ink-muted">
      {format(t.exercise.noVoice, { language: t.exercise.voiceLanguage[lang] })}
    </p>
  );
}
