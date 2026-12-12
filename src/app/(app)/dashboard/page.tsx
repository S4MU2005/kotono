import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUserId } from "@/server/db/supabase-server";

export const metadata = { title: "Painel — Kotono" };

async function Greeting() {
  const userId = await getCurrentUserId();
  if (!userId) redirect("/login");
  return (
    <p className="text-ink-muted">
      Sua conta está pronta. A trilha de aulas chega na próxima fase do projeto.
    </p>
  );
}

export default function DashboardPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-6 py-12">
      <h1 className="text-h1 font-semibold">Hoje</h1>
      <Suspense fallback={<p className="text-ink-muted">Carregando…</p>}>
        <Greeting />
      </Suspense>
    </main>
  );
}
