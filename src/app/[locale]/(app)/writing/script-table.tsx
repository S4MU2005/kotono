"use client";

import { useI18n } from "@/components/i18n/i18n-provider";
import { useState } from "react";
import { AudioButton } from "@/components/learning/audio-button";
import { CharacterStage } from "@/components/learning/character-stage";
import type { ScriptChar } from "@/server/learning/dashboard";


export function ScriptTable({ chars, lang }: { chars: ScriptChar[]; lang: "ja" | "ko" }) {
  const { t, format } = useI18n();
  const STATUS = t.writing.statuses;
  const [selected, setSelected] = useState<ScriptChar | null>(chars[0] ?? null);
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
      <ul className="grid grid-cols-5 gap-2 sm:grid-cols-8" lang={lang} aria-label={t.writing.characters}>
        {chars.map((c) => (
          <li key={c.itemId}>
            <button
              type="button"
              aria-pressed={selected?.itemId === c.itemId}
              onClick={() => setSelected(c)}
              className={`paper-card flex aspect-square w-full flex-col items-center justify-center gap-0.5 rounded-[8px] border-2 ${
                selected?.itemId === c.itemId ? "border-accent" : c.status === "known" ? "border-success/40" : "border-transparent"
              }`}
            >
              <span className="text-2xl leading-none">{c.text}</span>
              <span className="font-sans text-[11px] text-ink-muted" >{c.romanization}</span>
              <span className="sr-only">{STATUS[c.status]}</span>
              {c.status !== "new" ? (
                <span aria-hidden className={`size-1.5 rounded-full ${c.status === "known" ? "bg-success" : "bg-review"}`} />
              ) : null}
            </button>
          </li>
        ))}
      </ul>
      {selected ? (
        <aside className="flex flex-col items-center gap-3 lg:sticky lg:top-6 lg:self-start" aria-live="polite">
          <CharacterStage text={selected.text} lang={lang} reading={selected.romanization} />
          <AudioButton text={selected.text} lang={lang} showSlow />
          <p className="text-small text-ink-muted">{format(t.writing.status, { status: STATUS[selected.status] })}</p>
          {selected.mnemonic ? <p className="max-w-xs text-center">{selected.mnemonic}</p> : null}
          <p className="max-w-xs text-center text-small text-ink-muted">{t.writing.strokesSoon}</p>
        </aside>
      ) : null}
    </div>
  );
}
