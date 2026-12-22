"use client";

import { createContext, useContext, useId, useState, type ReactNode } from "react";
import { useI18n } from "@/components/i18n/i18n-provider";

type Lang = "ja" | "ko";
const NATIVE: Record<Lang, string> = { ja: "日本語", ko: "한국어" };

const Choice = createContext<{ lang: Lang; setLang: (lang: Lang) => void }>({ lang: "ja", setLang: () => {} });

/** O idioma escolhido no topo vale para a página inteira, inclusive a cor de destaque. */
export function LanguageChoiceProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("ja");
  return (
    <Choice value={{ lang, setLang }}>
      <div data-lang-theme={lang} className="flex flex-1 flex-col">{children}</div>
    </Choice>
  );
}

export function LanguageSwitch() {
  const { lang, setLang } = useContext(Choice);
  const { t } = useI18n();
  const name = useId();
  return (
    <fieldset className="flex w-fit gap-1 rounded-[var(--radius-control)] border border-grid bg-paper p-1">
      <legend className="sr-only">{t.landing.languageChoice}</legend>
      {(["ja", "ko"] as const).map((value) => (
        <label
          key={value}
          className="flex min-h-11 cursor-pointer items-center gap-2 rounded-[8px] px-3 text-ink-muted hover:text-ink has-[:checked]:bg-accent has-[:checked]:text-on-accent has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ai"
        >
          <input type="radio" name={name} value={value} checked={lang === value} onChange={() => setLang(value)} className="sr-only" />
          <span lang={value} aria-hidden>{NATIVE[value]}</span>
          <span className="font-semibold">{t.common.languages[value]}</span>
        </label>
      ))}
    </fieldset>
  );
}

/** As duas versões vêm prontas do servidor; só a do idioma escolhido aparece. */
export function ByLanguage({ ja, ko }: { ja: ReactNode; ko: ReactNode }) {
  const { lang } = useContext(Choice);
  return (
    <>
      <div hidden={lang !== "ja"}>{ja}</div>
      <div hidden={lang !== "ko"}>{ko}</div>
    </>
  );
}
