import { localeRedirect } from "@/server/i18n/locale";
import { Suspense } from "react";
import { getCurrentUserId } from "@/server/db/supabase-server";
import { DeleteAccountForm } from "./delete-account-form";

export const metadata = { title: "Conta — Kotono" };

async function AccountGuard({ children }: { children: React.ReactNode }) {
  const userId = await getCurrentUserId();
  if (!userId) return localeRedirect("/login");
  return <>{children}</>;
}

export default function AccountPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-6 py-12">
      <h1 className="text-h1 font-semibold">Conta</h1>
      <section className="flex flex-col gap-3">
        <h2 className="text-h2">Apagar conta</h2>
        <Suspense fallback={<p className="text-ink-muted">Carregando…</p>}>
          <AccountGuard>
            <DeleteAccountForm />
          </AccountGuard>
        </Suspense>
      </section>
    </main>
  );
}
