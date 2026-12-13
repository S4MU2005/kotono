"use client";

import { useSyncExternalStore } from "react";
import { useI18n } from "@/components/i18n/i18n-provider";
import { BCP47 } from "@/modules/i18n/locales";

const noop = () => () => {};

/** "às 18:30", "amanhã às 09:00" ou a data, no fuso e formato do aparelho. */
export function When({ iso }: { iso: string }) {
  const { t, format, locale } = useI18n();
  const tag = BCP47[locale];
  const text = useSyncExternalStore(
    noop,
    () => {
      const d = new Date(iso);
      const now = new Date();
      const time = d.toLocaleTimeString(tag, { hour: "2-digit", minute: "2-digit" });
      const day = (x: Date) => x.toLocaleDateString(tag);
      if (day(d) === day(now)) return format(t.when.today, { time });
      if (day(d) === day(new Date(now.getTime() + 86_400_000))) return format(t.when.tomorrow, { time });
      return d.toLocaleDateString(tag, { day: "numeric", month: "long" });
    },
    () => "",
  );
  return <time dateTime={iso}>{text}</time>;
}
