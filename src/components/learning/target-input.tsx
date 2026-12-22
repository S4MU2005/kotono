"use client";

import { useEffect, useRef, useState } from "react";
import { bind, unbind } from "wanakana";
import { HangulKeyboard } from "./hangul-keyboard";
import { useI18n } from "@/components/i18n/i18n-provider";

type Props = {
  lang: "ja" | "ko";
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
  label: string;
  /** "katakana": o romaji vira katakana (e - vira ー). */
  script?: "katakana";
  /** Põe o cursor no campo ao abrir, só em aparelhos com mouse (no celular abriria o teclado). */
  autoFocus?: boolean;
};

/**
 * Campo de resposta na língua-alvo. Japonês: romaji vira kana enquanto digita (wanakana).
 * Coreano: aceita o teclado coreano do sistema ou o teclado na tela.
 */
export function TargetInput({ lang, value, onChange, onSubmit, disabled, label, script, autoFocus = false }: Props) {
  const ref = useRef<HTMLInputElement>(null);
  const [showKeyboard, setShowKeyboard] = useState(lang === "ko");
  const { t } = useI18n();

  useEffect(() => {
    const el = ref.current;
    if (lang !== "ja" || !el) return;
    bind(el, { IMEMode: script === "katakana" ? "toKatakana" : true });
    const sync = () => onChange(el.value);
    el.addEventListener("input", sync);
    return () => {
      el.removeEventListener("input", sync);
      unbind(el);
    };
  }, [lang, onChange, script]);

  useEffect(() => {
    if (autoFocus && window.matchMedia("(hover: hover) and (pointer: fine)").matches) ref.current?.focus({ preventScroll: true });
  }, [autoFocus]);

  return (
    <div className="flex flex-col gap-3">
      <label className="sr-only" htmlFor="target-answer">
        {label}
      </label>
      <input
        id="target-answer"
        ref={ref}
        lang={lang}
        value={lang === "ko" ? value : undefined}
        defaultValue={lang === "ja" ? value : undefined}
        onChange={lang === "ko" ? (e) => onChange(e.target.value) : undefined}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.nativeEvent.isComposing) {
            e.preventDefault();
            if (!e.repeat) onSubmit();
          }
        }}
        disabled={disabled}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        className="min-h-12 rounded-[var(--radius-control)] border border-grid bg-sheet px-4 text-target-lg"
      />
      {lang === "ja" ? (
        <p className="text-small text-ink-muted">{script === "katakana" ? t.exercise.katakanaHelp : t.exercise.romajiHelp}</p>
      ) : (
        <>
          <button type="button" onClick={() => setShowKeyboard((s) => !s)} className="min-h-11 self-start text-small text-ai underline-offset-4 hover:underline">
            {showKeyboard ? t.exercise.hideKeyboard : t.exercise.showKeyboard}
          </button>
          {showKeyboard ? <HangulKeyboard value={value} onChange={onChange} disabled={disabled} /> : null}
        </>
      )}
    </div>
  );
}
