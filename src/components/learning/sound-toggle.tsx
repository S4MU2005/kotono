"use client";

import { useI18n } from "@/components/i18n/i18n-provider";
import { useSound } from "./use-sound";

export function SoundToggle() {
  const { enabled, setEnabled } = useSound();
  const { t } = useI18n();
  return (
    <button
      type="button"
      aria-pressed={enabled}
      onClick={() => setEnabled(!enabled)}
      className="min-h-11 rounded-[var(--radius-control)] px-3 text-small text-ink-muted hover:text-ink"
    >
      {enabled ? t.prefs.soundOn : t.prefs.soundOff}
    </button>
  );
}
