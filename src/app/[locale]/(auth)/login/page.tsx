import { getMessages } from "@/server/i18n/messages";
import { Suspense } from "react";
import { SiteHeader } from "@/components/landing/site-header";
import { getPublicSupabaseEnv } from "@/lib/supabase/env";
import { LoginForm } from "./login-form";

export async function generateMetadata() {
  const t = await getMessages();
  return { title: t.meta.login };
}

export default async function LoginPage() {
  const t = await getMessages();
  const configured = getPublicSupabaseEnv() !== null;
  const l = t.landing.login;

  return (
    <>
      <SiteHeader path="/login" signIn={false} />
      <main className="mx-auto grid w-full max-w-5xl flex-1 content-start gap-12 px-6 py-10 md:grid-cols-2 md:gap-20 lg:content-center lg:py-16">
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-3">
            <h1 className="text-h1 font-bold">{t.login.title}</h1>
            <p>{l.intro}</p>
          </div>
          {configured ? (
            <Suspense>
              <LoginForm />
            </Suspense>
          ) : (
            <p role="status" className="rounded-[var(--radius-panel)] bg-sheet p-5">
              {t.login.notConfigured}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-4 border-t border-grid pt-8 md:border-t-0 md:border-l md:pt-0 md:pl-10">
          <h2 className="text-h2 font-semibold">{l.nextTitle}</h2>
          <ol className="flex list-decimal flex-col gap-4 pl-5 marker:font-semibold">
            <li className="pl-2">{l.next1}</li>
            <li className="pl-2">{l.next2}</li>
            <li className="pl-2">{l.next3}</li>
          </ol>
          <p className="mt-4 border-t border-grid pt-4 text-small text-ink-muted">{t.common.unreviewedNotice}</p>
        </div>
      </main>
    </>
  );
}
