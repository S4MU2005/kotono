import { SiteHeader } from "@/components/landing/site-header";
import { StartLink } from "@/components/landing/start-link";
import { LocalLink } from "@/components/nav/local-link";
import { getMessages } from "@/server/i18n/messages";

export default async function NotFound() {
  const t = await getMessages();
  const n = t.landing.notFound;
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-6 px-6 py-16">
        <p className="flex flex-wrap items-end gap-x-4 gap-y-2">
          <span lang="ja" className="text-stage">ない</span>
          <span className="pb-3 text-ink-muted">nai {n.glyphMeaning}</span>
        </p>
        <h1 className="text-h1 font-bold">{n.title}</h1>
        <p>{n.text}</p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <StartLink href="/">{n.home}</StartLink>
          <LocalLink href="/dashboard" className="inline-flex min-h-11 items-center text-ai underline-offset-4 hover:underline">
            {n.study}
          </LocalLink>
        </div>
      </main>
    </>
  );
}
