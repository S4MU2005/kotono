"use client";

import { useI18n } from "@/components/i18n/i18n-provider";
import { useRomanization } from "./use-romanization";

export function RomanizationToggle() {
  const { show, setShow } = useRomanization();
  const { t } = useI18n();
  return (
    <button
      type="button"
      aria-pressed={show}
      onClick={() => setShow(!show)}
      className="min-h-11 rounded-[var(--radius-control)] px-3 text-small text-ink-muted hover:text-ink"
    >
      {show ? t.prefs.romanOn : t.prefs.romanOff}
    </button>
  );
}
