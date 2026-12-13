"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { deleteAccount, type DeleteAccountState } from "@/server/actions/auth";
import { useI18n } from "@/components/i18n/i18n-provider";

export function DeleteAccountForm() {
  const { t, format } = useI18n();
  const [state, action, pending] = useActionState<DeleteAccountState, FormData>(deleteAccount, {
    status: "idle",
  });
  return (
    <form action={action} className="flex flex-col gap-3">
      <label htmlFor="confirm">
        {format(t.account.deleteConfirmLabel, { word: t.account.deleteWord })}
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
        {pending ? t.account.deleting : t.account.deleteButton}
      </Button>
    </form>
  );
}
