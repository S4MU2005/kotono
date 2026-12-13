import { getMessages } from "@/server/i18n/messages";
import { localeRedirect } from "@/server/i18n/locale";
import { getInstructionLocale } from "@/server/i18n/instruction";
import { Suspense } from "react";
import { getCurrentUserId } from "@/server/db/supabase-server";
import { DeleteAccountForm } from "./delete-account-form";
import { InstructionForm } from "./instruction-form";
import { TrackForm } from "./track-form";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { createSupabaseServerClient } from "@/server/db/supabase-server";
import { getLearningLanguages } from "@/server/learning/dashboard";

export async function generateMetadata() {
  const t = await getMessages();
  return { title: t.meta.account };
}

async function Account() {
  const t = await getMessages();
  const userId = await getCurrentUserId();
  if (!userId) return localeRedirect("/login");
  const instruction = await getInstructionLocale();
  const db = await createSupabaseServerClient();
  const learning = db ? await getLearningLanguages(db) : [];
  return (
    <>
      <section className="flex flex-col gap-3">
        <h2 className="text-h2">{t.prefs.theme}</h2>
        <div className="self-start">
          <ThemeToggle />
        </div>
      </section>
      {learning.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-h2">{t.account.trackTitle}</h2>
          <p className="text-ink-muted">{t.account.trackHelp}</p>
          {learning.map((l) => (
            <TrackForm key={l.language} language={l.language} current={l.track} />
          ))}
        </section>
      ) : null}
      <section className="flex flex-col gap-3">
        <h2 className="text-h2">{t.account.explanationsTitle}</h2>
        <InstructionForm current={instruction} />
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-h2">{t.account.deleteTitle}</h2>
        <DeleteAccountForm />
      </section>
    </>
  );
}

export default async function AccountPage() {
  const t = await getMessages();
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-6 py-12">
      <h1 className="text-h1 font-semibold">{t.account.title}</h1>
      <Suspense fallback={<p className="text-ink-muted">{t.common.loading}</p>}>
        <Account />
      </Suspense>
    </main>
  );
}
