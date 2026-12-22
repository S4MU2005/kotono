"use client";

import { LogOut, UserRound } from "lucide-react";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useI18n } from "@/components/i18n/i18n-provider";
import { LocalLink as Link } from "@/components/nav/local-link";
import { stripLocale } from "@/modules/i18n/locales";

type NavKey = "today" | "path" | "notes" | "review" | "vocab" | "writing";

/** O caderno mora dentro da Trilha: no celular ele não ocupa lugar na barra. */
const LINKS: { href: string; key: NavKey; glyph: string; desktopOnly?: boolean }[] = [
  { href: "/dashboard", key: "today", glyph: "今" },
  { href: "/learn", key: "path", glyph: "道" },
  { href: "/learn/notes", key: "notes", glyph: "記", desktopOnly: true },
  { href: "/review", key: "review", glyph: "復" },
  { href: "/vocab", key: "vocab", glyph: "語" },
  { href: "/writing", key: "writing", glyph: "書" },
];

/** Menu lateral no desktop e barra inferior no celular. `language` mostra o idioma em estudo. */
export function AppNav({ language, signOut }: { language?: ReactNode; signOut?: () => Promise<void> }) {
  const path = stripLocale(usePathname());
  const { t } = useI18n();
  const label = (key: NavKey) => (key === "notes" ? t.today.notes : t.nav[key]);
  const under = (href: string) => path === href || path.startsWith(`${href}/`);
  const active = (href: string, desktop: boolean) => under(href) && !(desktop && href === "/learn" && under("/learn/notes"));
  return (
    <>
      <nav aria-label={t.nav.main} className="sticky top-0 z-20 hidden h-dvh w-56 shrink-0 flex-col border-r border-grid px-3 py-6 lg:flex">
        <Link href="/dashboard" className="flex min-h-11 items-center px-3 text-xl font-bold">
          <span>
            kotono<span className="text-stamp">.</span>
          </span>
        </Link>
        <div className="mb-5 min-h-6 px-3">{language}</div>
        <ul className="flex flex-col gap-1">
          {LINKS.map((l) => {
            const on = active(l.href, true);
            return (
              <li key={l.href} className="group relative">
                <Link
                  href={l.href}
                  aria-current={on ? "page" : undefined}
                  aria-describedby={`glyph-${l.key}`}
                  className={`flex min-h-11 items-center gap-3 rounded-[10px] px-3 ${on ? "bg-sheet font-semibold shadow-[0_1px_0_var(--grid)]" : "text-ink-muted hover:text-ink"}`}
                >
                  <span aria-hidden lang="ja" className={`grid size-8 shrink-0 place-items-center rounded-full border-2 ${on ? "border-stamp text-stamp" : "border-grid"}`}>
                    {l.glyph}
                  </span>
                  {label(l.key)}
                </Link>
                {/* O que o kanji do menu quer dizer: aparece com o mouse ou o teclado. */}
                <span
                  id={`glyph-${l.key}`}
                  role="tooltip"
                  className="pointer-events-none invisible absolute top-1/2 left-full ml-2 -translate-y-1/2 rounded-[8px] bg-ink px-3 py-2 text-small whitespace-nowrap text-paper group-focus-within:visible group-hover:visible"
                >
                  <span lang="ja">{t.today.glyphs[l.key].slice(0, 1)}</span>
                  {t.today.glyphs[l.key].slice(1)}
                </span>
              </li>
            );
          })}
        </ul>
        <div className="mt-auto flex flex-col gap-1 border-t border-grid pt-3">
          <Link
            href="/account"
            aria-current={under("/account") ? "page" : undefined}
            className={`flex min-h-11 items-center gap-3 rounded-[10px] px-4 ${under("/account") ? "bg-sheet font-semibold" : "text-ink-muted hover:text-ink"}`}
          >
            <UserRound aria-hidden className="size-5" />
            {t.common.account}
          </Link>
          {signOut ? (
            <form action={signOut}>
              <button type="submit" className="flex min-h-11 w-full items-center gap-3 rounded-[10px] px-4 text-ink-muted hover:text-ink">
                <LogOut aria-hidden className="size-5" />
                {t.common.signOut}
              </button>
            </form>
          ) : null}
        </div>
      </nav>

      <nav aria-label={t.nav.main} className="fixed inset-x-0 bottom-0 z-20 border-t border-grid bg-sheet pb-[env(safe-area-inset-bottom)] lg:hidden">
        <ul className="mx-auto flex max-w-xl">
          {LINKS.filter((l) => !l.desktopOnly).map((l) => {
            const on = active(l.href, false);
            return (
              <li key={l.href} className="flex-1">
                <Link href={l.href} aria-current={on ? "page" : undefined} className={`flex min-h-16 flex-col items-center justify-center gap-1 text-[12px] ${on ? "font-semibold" : "text-ink-muted"}`}>
                  <span aria-hidden lang="ja" className={`grid size-8 place-items-center rounded-full border-2 text-lg leading-none ${on ? "border-stamp text-stamp" : "border-transparent"}`}>
                    {l.glyph}
                  </span>
                  {label(l.key)}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
