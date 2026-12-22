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
import { loadLearnerSummary } from "@/server/learning/journey";
import { localizePath } from "@/modules/i18n/locales";
import { getUiLocale } from "@/server/i18n/locale";
import { MinutesForm } from "./minutes-form";
import { Summary } from "./summary";
import { Bone, Loading } from "@/components/dashboard/skeleton";
import { signOut } from "@/server/actions/auth";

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
  const summaries = db ? await Promise.all(learning.map((l) => loadLearnerSummary(db, l.language, instruction))) : [];
  const exportHref = localizePath("/account/export", await getUiLocale());
  return (
    <>
      {learning.map((l, i) => (
        <section key={l.language} aria-labelledby={`learning-${l.language}`} data-lang-theme={l.language} className="flex flex-col gap-6 border-b border-grid pb-8">
          <div className="flex flex-col gap-1">
            <h2 id={`learning-${l.language}`} className="text-h2">{t.common.languages[l.language]}</h2>
            <p className="text-ink-muted">
              {t.account.goal}: {l.goal && l.goal in t.onboarding.goals ? t.onboarding.goals[l.goal as keyof typeof t.onboarding.goals] : t.account.goalNone}
            </p>
          </div>
          <Summary s={summaries[i]} t={t} />
          <div className="flex flex-col gap-2">
            <TrackForm language={l.language} current={l.track} />
            <p className="text-small text-ink-muted">{t.account.trackHelp}</p>
          </div>
          <MinutesForm language={l.language} current={l.dailyMinutes} />
        </section>
      ))}
      <section className="flex flex-col gap-3">
        <h2 className="text-h2">{t.prefs.theme}</h2>
        <div className="self-start">
          <ThemeToggle />
        </div>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-h2">{t.account.explanationsTitle}</h2>
        <InstructionForm current={instruction} />
      </section>
      {/* No celular, é aqui que se sai da conta: o menu lateral só existe no desktop. */}
      <form action={signOut} className="lg:hidden">
        <button type="submit" className="min-h-11 rounded-[var(--radius-control)] border border-grid px-5 py-2.5 font-semibold">{t.today.signOutLabel}</button>
      </form>
      <section className="flex flex-col gap-3">
        <h2 className="text-h2">{t.account.exportTitle}</h2>
        <p className="text-ink-muted">{t.account.exportHelp}</p>
        <a href={exportHref} download className="min-h-11 self-start rounded-[var(--radius-control)] border border-grid px-5 py-2.5 font-semibold">{t.account.exportButton}</a>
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
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-5 pt-4 pb-14 lg:px-8 lg:pt-10">
      <h1 className="text-h1 font-semibold">{t.account.title}</h1>
      <Suspense
        fallback={
          <Loading label={t.common.loading} className="flex flex-col gap-6">
            <Bone className="h-8 w-40" />
            <div className="grid grid-cols-3 gap-3">
              <Bone className="h-20" />
              <Bone className="h-20" />
              <Bone className="h-20" />
            </div>
            <Bone className="h-40" />
          </Loading>
        }
      >
        <Account />
      </Suspense>
    </main>
  );
}
