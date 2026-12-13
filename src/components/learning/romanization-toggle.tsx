"use client";

import { useRomanization } from "./use-romanization";

export function RomanizationToggle() {
  const { show, setShow } = useRomanization();
  return (
    <button
      type="button"
      aria-pressed={show}
      onClick={() => setShow(!show)}
      className="min-h-11 rounded-[var(--radius-control)] px-3 text-small text-ink-muted hover:text-ink"
    >
      {show ? "Romanização: ligada" : "Romanização: desligada"}
    </button>
  );
}
