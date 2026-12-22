"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { setActiveLanguage } from "@/server/actions/preferences";
import { useI18n } from "@/components/i18n/i18n-provider";

const LABEL = { ja: "日本語", ko: "한국어" } as const;

/** Aparece só para quem estuda os dois idiomas. */
export function LanguageSwitcher({ active, languages }: { active: "ja" | "ko"; languages: ("ja" | "ko")[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const { t } = useI18n();
  if (languages.length < 2) return null;
  return (
    <div role="radiogroup" aria-label={t.nav.language} className="flex gap-1 self-start rounded-[var(--radius-control)] border border-grid bg-sheet p-1">
      {languages.map((lang) => (
        <button
          key={lang}
          type="button"
          role="radio"
          aria-checked={active === lang}
          disabled={pending}
          lang={lang}
          onClick={() =>
            startTransition(async () => {
              await setActiveLanguage(lang);
              router.refresh();
            })
          }
          className={`min-h-11 min-w-20 rounded-[8px] px-4 ${active === lang ? "bg-ai text-on-ai" : "text-ink-muted hover:text-ink"}`}
        >
          {LABEL[lang]}
        </button>
      ))}
    </div>
  );
}
