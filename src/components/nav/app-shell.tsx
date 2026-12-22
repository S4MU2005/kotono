import { UserRound } from "lucide-react";
import type { ReactNode } from "react";
import type { Messages } from "@/modules/i18n/messages";
import { AppNav } from "./app-nav";
import { LocalLink as Link } from "./local-link";

const NATIVE = { ja: "日本語", ko: "한국어" } as const;

/** O idioma em estudo, no nome dele mesmo e no da interface. */
export function StudyLanguage({ language, t }: { language: "ja" | "ko"; t: Messages }) {
  return (
    <p className="flex items-baseline gap-2 text-small text-ink-muted">
      <span className="sr-only">{t.today.studying}</span>
      <span lang={language} className="text-body text-ink">
        {NATIVE[language]}
      </span>
      {t.common.languages[language]}
    </p>
  );
}

/** Moldura das telas do aluno: menu, idioma em estudo e, no celular, o topo com a conta. */
export function AppShell({ t, language, signOut, children }: { t: Messages; language: ReactNode; signOut: () => Promise<void>; children: ReactNode }) {
  return (
    <div className="flex min-h-full flex-1">
      <AppNav language={language} signOut={signOut} />
      <div className="flex min-w-0 flex-1 flex-col pb-20 lg:pb-0">
        <header className="flex items-center gap-4 px-5 pt-3 lg:hidden">
          <Link href="/dashboard" className="flex min-h-11 items-center text-lg font-bold">
            <span>
              kotono<span className="text-stamp">.</span>
            </span>
          </Link>
          {language}
          <Link href="/account" className="ml-auto flex min-h-11 items-center gap-2 text-small text-ink-muted hover:text-ink">
            <UserRound aria-hidden className="size-5" />
            {t.common.account}
          </Link>
        </header>
        {children}
      </div>
    </div>
  );
}
