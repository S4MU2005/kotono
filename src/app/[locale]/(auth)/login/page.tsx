import { getMessages } from "@/server/i18n/messages";
import { Suspense } from "react";
import { getPublicSupabaseEnv } from "@/lib/supabase/env";
import { LoginForm } from "./login-form";

export async function generateMetadata() {
  const t = await getMessages();
  return { title: t.meta.login };
}

export default async function LoginPage() {
  const t = await getMessages();
  const configured = getPublicSupabaseEnv() !== null;

  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 px-6 py-16">
      <div className="flex flex-col gap-2">
        <h1 className="text-h1 font-semibold">{t.login.title}</h1>
        <p className="text-ink-muted">{t.login.subtitle}</p>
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
    </main>
  );
}
