"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { deleteAccount, type DeleteAccountState } from "@/server/actions/auth";

export function DeleteAccountForm() {
  const [state, action, pending] = useActionState<DeleteAccountState, FormData>(deleteAccount, {
    status: "idle",
  });
  return (
    <form action={action} className="flex flex-col gap-3">
      <label htmlFor="confirm">
        Para apagar sua conta e todo o seu progresso, digite <strong>apagar</strong>. Isso não
        pode ser desfeito.
      </label>
      <input
        id="confirm"
        name="confirm"
        autoComplete="off"
        className="min-h-11 rounded-[var(--radius-control)] border border-grid bg-sheet px-4"
      />
      {state.status === "error" ? (
        <p role="alert" className="text-small text-stamp">
          {state.message}
        </p>
      ) : null}
      <Button type="submit" variant="secondary" disabled={pending} className="self-start text-stamp">
        {pending ? "Apagando…" : "Apagar minha conta"}
      </Button>
    </form>
  );
}
