import { ThemeToggle } from "@/components/theme/theme-toggle";
import { catalog } from "@/server/content/catalog";
import { format } from "@/modules/i18n/messages";
import { getMessages } from "@/server/i18n/messages";
import { StartLink } from "./start-link";

/** O que existe e o que falta, dito antes do convite para começar. */
export async function Status() {
  const t = await getMessages();
  const s = t.landing.status;
  const lessons = catalog.courses().flatMap((c) => c.units.flatMap((u) => u.lessons)).length;
  const facts = [
    [s.alphaTitle, format(s.alpha, { lessons })],
    [s.reviewTitle, s.review],
    [s.aloneTitle, s.alone],
    [s.freeTitle, s.free],
  ];
  return (
    <section className="border-t border-grid">
      <div className="mx-auto grid w-full max-w-6xl gap-x-16 gap-y-8 px-6 py-16 lg:grid-cols-[2fr_3fr]">
        <div className="flex flex-col gap-6">
          <h2 className="text-h1 font-bold text-balance">{s.title}</h2>
          <div className="hidden lg:block"><StartLink>{s.cta}</StartLink></div>
        </div>
        <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
          {facts.map(([title, text]) => (
            <div key={title} className="flex flex-col gap-1">
              <dt className="font-semibold">{title}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
        <div className="lg:hidden"><StartLink>{s.cta}</StartLink></div>
      </div>
    </section>
  );
}

export async function SiteFooter() {
  const t = await getMessages();
  return (
    <footer className="border-t border-grid">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-6">
        <p className="text-small text-ink-muted">Kotono. {t.meta.description}</p>
        <ThemeToggle />
      </div>
    </footer>
  );
}
