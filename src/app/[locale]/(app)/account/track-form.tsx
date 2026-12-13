"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useI18n } from "@/components/i18n/i18n-provider";
import { TRACKS, type Track } from "@/modules/content/schema";
import { setTrack } from "@/server/actions/preferences";

export function TrackForm({ language, current }: { language: "ja" | "ko"; current: Track }) {
  const { t } = useI18n();
  const router = useRouter();
  const [value, setValue] = useState(current);
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  const choose = (track: Track) => {
    setValue(track);
    setSaved(false);
    startTransition(async () => {
      const res = await setTrack({ language, track });
      if (res.ok) {
        setSaved(true);
        router.refresh();
      }
    });
  };

  return (
    <div className="flex flex-col gap-2">
      <p className="font-semibold">{t.common.languages[language]}</p>
      <div role="radiogroup" aria-label={`${t.account.trackTitle} · ${t.common.languages[language]}`} className="flex flex-wrap gap-2">
        {TRACKS.map((track) => (
          <button
            key={track}
            type="button"
            role="radio"
            aria-checked={value === track}
            disabled={pending}
            onClick={() => choose(track)}
            className={`min-h-11 rounded-[var(--radius-control)] border-2 px-4 ${value === track ? "border-ai" : "border-grid"} bg-sheet`}
          >
            {t.account.tracks[track]}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="text-small text-success">
        {saved ? t.account.saved : ""}
      </p>
    </div>
  );
}
