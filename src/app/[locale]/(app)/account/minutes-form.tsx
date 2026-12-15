"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useI18n } from "@/components/i18n/i18n-provider";
import { DAILY_MINUTES } from "@/modules/onboarding/schema";
import { setDailyMinutes } from "@/server/actions/preferences";

export function MinutesForm({ language, current }: { language: "ja" | "ko"; current: number }) {
  const { t, format } = useI18n();
  const router = useRouter();
  const [value, setValue] = useState(current);
  const [status, setStatus] = useState<"idle" | "saved" | "error">("idle");
  const [pending, startTransition] = useTransition();
  const options = [...new Set([...DAILY_MINUTES, current])].sort((a, b) => a - b);

  const choose = (minutes: number) => {
    const before = value;
    setValue(minutes);
    setStatus("idle");
    startTransition(async () => {
      const res = await setDailyMinutes({ language, minutes });
      setStatus(res.ok ? "saved" : "error");
      if (res.ok) router.refresh();
      else setValue(before);
    });
  };

  return (
    <div className="flex flex-col gap-2">
      <p className="font-semibold">{t.account.dailyTime}</p>
      <div role="radiogroup" aria-label={`${t.account.dailyTime} · ${t.common.languages[language]}`} className="flex flex-wrap gap-2">
        {options.map((minutes) => (
          <button
            key={minutes}
            type="button"
            role="radio"
            aria-checked={value === minutes}
            disabled={pending}
            onClick={() => choose(minutes)}
            className={`min-h-11 rounded-[var(--radius-control)] border-2 px-4 ${value === minutes ? "border-ai" : "border-grid"} bg-sheet`}
          >
            {format(t.lesson.minutes, { minutes })}
          </button>
        ))}
      </div>
      <p aria-live="polite" className={`text-small ${status === "error" ? "text-stamp" : "text-success"}`}>
        {status === "saved" ? t.account.saved : status === "error" ? t.account.saveFailed : ""}
      </p>
    </div>
  );
}
