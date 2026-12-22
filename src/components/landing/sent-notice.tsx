"use client";

import { useI18n } from "@/components/i18n/i18n-provider";
import { Button } from "@/components/ui/button";

/** Depois do envio: para onde foi, onde abrir e o que fazer se não chegar. */
export function SentNotice({ email, onReset }: { email: string; onReset?: () => void }) {
  const { t } = useI18n();
  const l = t.landing.login;
  return (
    <div className="flex flex-col gap-4">
      <div role="status" tabIndex={-1} ref={(el) => el?.focus()} className="flex flex-col gap-3 outline-none!">
        <h2 className="text-h2 font-semibold">{l.sentTitle}</h2>
        <p>
          {l.sentTo} <strong className="font-semibold wrap-anywhere">{email}</strong>.
        </p>
        <p>{l.sentBrowser}</p>
        <p className="text-ink-muted">{l.sentMissing}</p>
      </div>
      <Button variant="secondary" className="w-fit" onClick={() => onReset?.()}>
        {l.otherEmail}
      </Button>
    </div>
  );
}
