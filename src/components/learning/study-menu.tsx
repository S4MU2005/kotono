"use client";

import { Settings2 } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { useI18n } from "@/components/i18n/i18n-provider";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { RomanizationToggle } from "./romanization-toggle";
import { SoundToggle } from "./sound-toggle";

/** Ajustes da aula (tema, romanização e som) num menu só, para a tela ficar com o conteúdo. */
export function StudyMenu({ showRomanization = true }: { showRomanization?: boolean }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => {
      if (e.target instanceof Node && !root.current?.contains(e.target)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div ref={root} data-own-enter className="relative">
      <button
        ref={trigger}
        type="button"
        aria-label={t.study.settings}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen((o) => !o)}
        className="grid size-11 place-items-center rounded-[var(--radius-control)] hover:bg-current/10 focus-visible:outline-current"
      >
        <Settings2 aria-hidden className="size-5" />
      </button>
      {open ? (
        <div id={id} role="group" aria-label={t.study.settings} className="paper-card absolute top-full right-0 z-30 mt-1 flex w-max flex-col gap-1 rounded-[var(--radius-control)] border border-grid p-3 text-ink">
          <ThemeToggle />
          <div className="flex flex-col items-start">
            {showRomanization ? <RomanizationToggle /> : null}
            <SoundToggle />
          </div>
        </div>
      ) : null}
    </div>
  );
}
