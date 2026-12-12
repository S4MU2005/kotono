"use client";

import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { sendMagicLink, type LoginState } from "@/server/actions/auth";

const NOTICES: Record<string, string> = {
  link: "Esse link expirou ou já foi usado. Peça um novo abaixo.",
  deleted: "Sua conta e seus dados foram apagados.",
};

export function LoginForm() {
  const params = useSearchParams();
  const notice = params.get("error") === "link" ? NOTICES.link : params.get("deleted") ? NOTICES.deleted : null;
  const [state, action, pending] = useActionState<LoginState, FormData>(sendMagicLink, { status: "idle" });

  if (state.status === "sent") {
    return (
      <p role="status" className="rounded-[var(--radius-panel)] bg-sheet p-5">
        Enviamos um link de acesso para <strong>{state.email}</strong>. Abra o e-mail neste
        aparelho para entrar.
      </p>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      {notice ? (
        <p role="status" className="text-small text-ink-muted">
          {notice}
        </p>
      ) : null}
      <label htmlFor="email" className="font-semibold">
        E-mail
      </label>
      <input
        id="email"
        name="email"
        type="email"
        autoComplete="email"
        required
        aria-describedby={state.status === "error" ? "email-error" : undefined}
        className="min-h-11 rounded-[var(--radius-control)] border border-grid bg-sheet px-4 text-ink"
      />
      {state.status === "error" ? (
        <p id="email-error" role="alert" className="text-small text-stamp">
          {state.message}
        </p>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Enviando…" : "Receber link de acesso"}
      </Button>
    </form>
  );
}
