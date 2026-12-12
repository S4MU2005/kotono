"use client";

import { useEffect, useRef, useState } from "react";
import { bind, unbind } from "wanakana";
import { HangulKeyboard } from "./hangul-keyboard";

type Props = {
  lang: "ja" | "ko";
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
  label: string;
};

/**
 * Campo de resposta na língua-alvo. Japonês: romaji vira kana enquanto digita (wanakana).
 * Coreano: aceita o teclado coreano do sistema ou o teclado na tela.
 */
export function TargetInput({ lang, value, onChange, onSubmit, disabled, label }: Props) {
  const ref = useRef<HTMLInputElement>(null);
  const [showKeyboard, setShowKeyboard] = useState(lang === "ko");

  useEffect(() => {
    const el = ref.current;
    if (lang !== "ja" || !el) return;
    bind(el, { IMEMode: true });
    const sync = () => onChange(el.value);
    el.addEventListener("input", sync);
    return () => {
      el.removeEventListener("input", sync);
      unbind(el);
    };
  }, [lang, onChange]);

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
            onSubmit();
          }
        }}
        disabled={disabled}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        className="min-h-12 rounded-[var(--radius-control)] border border-grid bg-sheet px-4 text-target-lg"
      />
      {lang === "ja" ? (
        <p className="text-small text-ink-muted">Digite em romaji: &quot;wa&quot; vira わ, &quot;ha&quot; vira は, &quot;nn&quot; vira ん.</p>
      ) : (
        <>
          <button type="button" onClick={() => setShowKeyboard((s) => !s)} className="self-start text-small text-ai underline-offset-4 hover:underline">
            {showKeyboard ? "Esconder teclado de Hangul" : "Mostrar teclado de Hangul"}
          </button>
          {showKeyboard ? <HangulKeyboard value={value} onChange={onChange} disabled={disabled} /> : null}
        </>
      )}
    </div>
  );
}
