"use client";

import { useSound } from "./use-sound";

export function SoundToggle() {
  const { enabled, setEnabled } = useSound();
  return (
    <button
      type="button"
      aria-pressed={enabled}
      onClick={() => setEnabled(!enabled)}
      className="min-h-11 rounded-[var(--radius-control)] px-3 text-small text-ink-muted hover:text-ink"
    >
      {enabled ? "Som: ligado" : "Som: desligado"}
    </button>
  );
}
