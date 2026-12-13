import { LocalLink as Link } from "@/components/nav/local-link";
import { AppNav } from "@/components/nav/app-nav";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { signOut } from "@/server/actions/auth";
import { getMessages } from "@/server/i18n/messages";

export default async function AppLayout({ children }: LayoutProps<"/[locale]">) {
  const t = await getMessages();
  return (
    <div className="flex min-h-full flex-1">
      <AppNav />
      <div className="flex min-w-0 flex-1 flex-col pb-16 lg:pb-0">
        <header className="flex items-center justify-between gap-4 px-5 pt-4 lg:justify-end">
          <Link href="/dashboard" className="text-lg font-bold lg:hidden">
            kotono<span className="text-stamp">.</span>
          </Link>
          <div className="flex items-center gap-4 text-small">
            <div className="lg:hidden">
              <ThemeToggle />
            </div>
            <Link href="/account" className="text-ink-muted hover:text-ink lg:hidden">
              {t.common.account}
            </Link>
            <form action={signOut}>
              <button type="submit" className="min-h-11 text-ink-muted hover:text-ink">
                {t.common.signOut}
              </button>
            </form>
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}
