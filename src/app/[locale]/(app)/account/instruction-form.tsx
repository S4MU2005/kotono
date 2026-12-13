"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useI18n } from "@/components/i18n/i18n-provider";
import { INSTRUCTION_LOCALES, type InstructionLocale } from "@/modules/i18n/locales";
import { setInstructionLocale } from "@/server/actions/preferences";

export function InstructionForm({ current }: { current: InstructionLocale }) {
  const { t } = useI18n();
  const router = useRouter();
  const [value, setValue] = useState(current);
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  const choose = (next: InstructionLocale) => {
    setValue(next);
    setSaved(false);
    startTransition(async () => {
      const res = await setInstructionLocale(next);
      if (res.ok) {
        setSaved(true);
        router.refresh();
      }
    });
  };

  return (
    <div className="flex flex-col gap-2">
      <p className="text-ink-muted">{t.account.explanationsHelp}</p>
      <div role="radiogroup" aria-label={t.account.explanationsTitle} className="flex gap-2">
        {INSTRUCTION_LOCALES.map((loc) => (
          <button
            key={loc}
            type="button"
            role="radio"
            aria-checked={value === loc}
            disabled={pending}
            onClick={() => choose(loc)}
            className={`min-h-11 rounded-[var(--radius-control)] border-2 px-4 ${value === loc ? "border-ai" : "border-grid"} bg-sheet`}
          >
            {t.onboarding.instruction[loc]}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="text-small text-success">
        {saved ? t.account.saved : ""}
      </p>
    </div>
  );
}
