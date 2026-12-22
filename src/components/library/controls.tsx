"use client";

import { Volume2 } from "lucide-react";
import { useId, useRef, type KeyboardEvent, type ReactNode } from "react";
import { useI18n } from "@/components/i18n/i18n-provider";
import { useAudio } from "@/components/learning/use-audio";

type Tab<T extends string> = { id: T; label: string; count?: number };

/** Abas com setas do teclado. O painel usa `tabPanelProps(base, id)`. */
export function Tabs<T extends string>({ base, label, tabs, value, onChange }: { base: string; label: string; tabs: Tab<T>[]; value: T; onChange: (id: T) => void }) {
  const list = useRef<HTMLDivElement>(null);
  const onKeyDown = (e: KeyboardEvent) => {
    const at = tabs.findIndex((t) => t.id === value);
    const to = { ArrowRight: (at + 1) % tabs.length, ArrowLeft: (at - 1 + tabs.length) % tabs.length, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    onChange(tabs[to].id);
    list.current?.querySelectorAll<HTMLButtonElement>("[role=tab]")[to]?.focus();
  };
  return (
    <div ref={list} role="tablist" aria-label={label} onKeyDown={onKeyDown} className="flex gap-6 border-b border-grid">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          id={`${base}-tab-${tab.id}`}
          aria-selected={tab.id === value}
          aria-controls={`${base}-panel`}
          tabIndex={tab.id === value ? 0 : -1}
          onClick={() => onChange(tab.id)}
          className={`-mb-px min-h-11 border-b-[3px] text-left ${tab.id === value ? "border-accent font-semibold" : "border-transparent text-ink-muted hover:text-ink"}`}
        >
          {tab.label}
          {tab.count !== undefined ? <span className="ml-2 text-small font-normal text-ink-muted">{tab.count}</span> : null}
        </button>
      ))}
    </div>
  );
}

export const tabPanelProps = (base: string, active: string) => ({ role: "tabpanel", id: `${base}-panel`, "aria-labelledby": `${base}-tab-${active}` }) as const;

/** Escolha única em botões. São radios nativos: setas e leitor de tela funcionam sem código extra. */
export function Segmented<T extends string>({ label, options, value, onChange }: { label: string; options: { id: T; label: string }[]; value: T; onChange: (id: T) => void }) {
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">{label}</legend>
      <div className="flex flex-wrap gap-1 rounded-[var(--radius-control)] border border-grid bg-sheet p-1 text-small">
        {options.map((o) => (
          <label
            key={o.id}
            className="relative flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-[8px] px-2.5 text-center whitespace-nowrap sm:px-3 has-checked:bg-accent has-checked:text-on-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ai"
          >
            <input type="radio" name={name} checked={value === o.id} onChange={() => onChange(o.id)} className="absolute inset-0 cursor-pointer opacity-0" />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function IconButton({ label, children, ...props }: { label: string; children: ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className="grid size-11 shrink-0 place-items-center rounded-[var(--radius-control)] text-ink-muted hover:bg-sheet hover:text-ink disabled:opacity-40"
      {...props}
    >
      {children}
    </button>
  );
}

/** Som em botão pequeno, para listas. Some quando o navegador não tem voz no idioma. */
export function SoundIcon({ text, lang }: { text: string; lang: "ja" | "ko" }) {
  const { play, canPlay, prerecorded } = useAudio(lang);
  const { t, format } = useI18n();
  if (!canPlay) return null;
  // O arquivo gravado é achado pelo texto exato; a voz do navegador leria "〜" em voz alta.
  return (
    <IconButton label={format(t.library.listenTo, { text })} onClick={() => play({ text: prerecorded ? text : text.replace(/〜/g, "") })}>
      <Volume2 aria-hidden className="size-5" />
    </IconButton>
  );
}
