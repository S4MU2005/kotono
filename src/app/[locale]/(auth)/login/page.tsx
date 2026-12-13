import { Suspense } from "react";
import { getPublicSupabaseEnv } from "@/lib/supabase/env";
import { LoginForm } from "./login-form";

export const metadata = { title: "Entrar — Kotono" };

export default function LoginPage() {
  const configured = getPublicSupabaseEnv() !== null;

  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 px-6 py-16">
      <div className="flex flex-col gap-2">
        <h1 className="text-h1 font-semibold">Entrar no Kotono</h1>
        <p className="text-ink-muted">Sem senha: enviamos um link de acesso para o seu e-mail.</p>
      </div>
      {configured ? (
        <Suspense>
          <LoginForm />
        </Suspense>
      ) : (
        <p role="status" className="rounded-[var(--radius-panel)] bg-sheet p-5">
          Supabase não configurado. Preencha o arquivo <code>.env.local</code> seguindo o{" "}
          <code>.env.example</code> para ativar o login.
        </p>
      )}
    </main>
  );
}
