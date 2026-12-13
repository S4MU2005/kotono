import { getMessages } from "@/server/i18n/messages";
import { localeRedirect } from "@/server/i18n/locale";
import { getInstructionLocale } from "@/server/i18n/instruction";
import { Suspense } from "react";
import { getCurrentUserId } from "@/server/db/supabase-server";
import { DeleteAccountForm } from "./delete-account-form";
import { InstructionForm } from "./instruction-form";

export async function generateMetadata() {
  const t = await getMessages();
  return { title: t.meta.account };
}

async function Account() {
  const t = await getMessages();
  const userId = await getCurrentUserId();
  if (!userId) return localeRedirect("/login");
  const instruction = await getInstructionLocale();
  return (
    <>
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
