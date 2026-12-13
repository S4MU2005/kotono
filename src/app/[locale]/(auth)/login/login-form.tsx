"use client";

import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { sendMagicLink, type LoginState } from "@/server/actions/auth";
import { useI18n } from "@/components/i18n/i18n-provider";

export function LoginForm() {
  const params = useSearchParams();
  const { t, format } = useI18n();
  const notice = params.get("error") === "link" ? t.login.linkExpired : params.get("deleted") ? t.login.deleted : null;
  const [state, action, pending] = useActionState<LoginState, FormData>(sendMagicLink, { status: "idle" });

  if (state.status === "sent") {
    return (
      <p role="status" className="rounded-[var(--radius-panel)] bg-sheet p-5">
        {format(t.login.sent, { email: state.email })}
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
        {t.login.email}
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
        {pending ? t.login.sending : t.login.send}
      </Button>
    </form>
  );
}
