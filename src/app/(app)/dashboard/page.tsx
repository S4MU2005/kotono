import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUserId } from "@/server/db/supabase-server";

export const metadata = { title: "Painel — Kotono" };

async function Greeting() {
  const userId = await getCurrentUserId();
  if (!userId) redirect("/login");
  return (
    <div className="flex flex-col items-start gap-4">
      <p className="text-ink-muted">O painel com plano diário e revisões chega na próxima fase. Por enquanto, siga pela trilha.</p>
      <Link href="/learn" className="min-h-11 rounded-[var(--radius-control)] bg-ai px-5 py-2.5 font-semibold text-sheet">Ir para a trilha</Link>
    </div>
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
