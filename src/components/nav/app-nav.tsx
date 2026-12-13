"use client";

import { LocalLink as Link } from "@/components/nav/local-link";
import { usePathname } from "next/navigation";
import { stripLocale } from "@/modules/i18n/locales";
import { useI18n } from "@/components/i18n/i18n-provider";
import { ThemeToggle } from "@/components/theme/theme-toggle";

const LINKS: { href: string; key: "today" | "path" | "review" | "vocab" | "writing"; glyph: string }[] = [
  { href: "/dashboard", key: "today", glyph: "今" },
  { href: "/learn", key: "path", glyph: "道" },
  { href: "/review", key: "review", glyph: "復" },
  { href: "/vocab", key: "vocab", glyph: "語" },
  { href: "/writing", key: "writing", glyph: "書" },
];

/** Menu lateral no desktop e barra inferior no celular. */
export function AppNav() {
  const path = stripLocale(usePathname());
  const { t } = useI18n();
  const active = (href: string) => path === href || path.startsWith(`${href}/`);
  return (
    <>
      <nav aria-label={t.nav.main} className="sticky top-0 hidden h-dvh w-56 shrink-0 flex-col gap-1 border-r border-grid px-3 py-6 lg:flex">
        <Link href="/dashboard" className="mb-6 px-3 text-xl font-bold">
          kotono<span className="text-stamp">.</span>
        </Link>
        {LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active(l.href) ? "page" : undefined}
            className={`flex min-h-11 items-center gap-3 rounded-[10px] px-3 ${active(l.href) ? "bg-sheet font-semibold shadow-[0_1px_0_var(--grid)]" : "text-ink-muted hover:text-ink"}`}
          >
            <span aria-hidden lang="ja" className={`grid size-7 place-items-center rounded-full border-2 text-small ${active(l.href) ? "border-stamp text-stamp" : "border-grid"}`}>
              {l.glyph}
            </span>
            {t.nav[l.key]}
          </Link>
        ))}
        <div className="mt-auto flex flex-col gap-3">
          <ThemeToggle />
          <Link href="/account" aria-current={active("/account") ? "page" : undefined} className="min-h-11 content-center rounded-[10px] px-3 text-ink-muted hover:text-ink">
            {t.common.account}
          </Link>
        </div>
      </nav>

      <nav aria-label={t.nav.main} className="fixed inset-x-0 bottom-0 z-20 flex justify-around border-t border-grid bg-sheet pb-[env(safe-area-inset-bottom)] lg:hidden">
        {LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active(l.href) ? "page" : undefined}
            className={`flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] ${active(l.href) ? "font-semibold text-stamp" : "text-ink-muted"}`}
          >
            <span aria-hidden lang="ja" className="text-lg leading-none">{l.glyph}</span>
            {t.nav[l.key]}
          </Link>
        ))}
      </nav>
    </>
  );
}
