import NextLink from "next/link";
import { LocalLink } from "@/components/nav/local-link";
import { getMessages } from "@/server/i18n/messages";
import { getUiLocale } from "@/server/i18n/locale";

const quiet = "inline-flex min-h-11 items-center underline-offset-4 hover:underline";

/** Cabeçalho das páginas públicas. `path`: a mesma página no outro idioma. */
export async function SiteHeader({ path = "", signIn = true }: { path?: string; signIn?: boolean }) {
  const t = await getMessages();
  const locale = await getUiLocale();
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center gap-4 px-6 py-2">
      <LocalLink href="/" className="inline-flex min-h-11 items-center text-xl font-bold">
        kotono<span className="text-stamp">.</span>
      </LocalLink>
      <nav aria-label={t.landing.siteNav} className="ml-auto flex items-center gap-4 sm:gap-6">
        <span role="group" className="flex gap-3 text-small" aria-label={t.prefs.uiLanguage}>
          {([["pt", "pt-BR", "Português"], ["en", "en", "English"]] as const).map(([value, lang, label]) => (
            <NextLink
              key={value}
              href={`/${value}${path}`}
              lang={lang}
              aria-current={locale === value ? "true" : undefined}
              className={`${quiet} ${locale === value ? "font-semibold" : "text-ink-muted"}`}
            >
              {label}
            </NextLink>
          ))}
        </span>
        {signIn ? (
          <LocalLink href="/login" className={`${quiet} font-semibold text-ai`}>
            {t.landing.signIn}
          </LocalLink>
        ) : null}
      </nav>
    </header>
  );
}
