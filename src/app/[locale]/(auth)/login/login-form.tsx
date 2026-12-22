"use client";

import { useActionState, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { SentNotice } from "@/components/landing/sent-notice";
import { sendMagicLink, type LoginState } from "@/server/actions/auth";
import { useI18n } from "@/components/i18n/i18n-provider";

export function LoginForm() {
  // Trocar a chave remonta o formulário: volta do aviso "enviado" para um campo limpo.
  const [round, setRound] = useState(0);
  return <EmailForm key={round} onReset={() => setRound((n) => n + 1)} />;
}

function EmailForm({ onReset }: { onReset: () => void }) {
  const params = useSearchParams();
  const { t } = useI18n();
  const notice = params.get("error") === "link" ? t.login.linkExpired : params.get("deleted") ? t.login.deleted : null;
  const [state, action, pending] = useActionState<LoginState, FormData>(sendMagicLink, { status: "idle" });
  const [email, setEmail] = useState("");

  if (state.status === "sent") return <SentNotice email={state.email} onReset={onReset} />;

  const failed = state.status === "error";
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      {notice ? (
        <p role="status" className="border-l-4 border-review pl-4">
          {notice}
        </p>
      ) : null}
      <div className="flex flex-col gap-2">
        <label htmlFor="email" className="font-semibold">
          {t.login.email}
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={failed || undefined}
          aria-describedby={failed ? "email-error" : undefined}
          className="min-h-12 rounded-[var(--radius-control)] border border-ink-muted bg-sheet px-4 text-lg text-ink"
        />
        {failed ? (
          <p id="email-error" role="alert" className="text-stamp">
            {state.message}
          </p>
        ) : null}
      </div>
      <Button type="submit" disabled={pending} className="min-h-12">
        {pending ? t.login.sending : t.login.send}
      </Button>
    </form>
  );
}
