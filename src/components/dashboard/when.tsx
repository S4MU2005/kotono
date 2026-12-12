"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** "às 18:30", "amanhã às 09:00" ou a data, no fuso e formato do aparelho. */
export function When({ iso }: { iso: string }) {
  const text = useSyncExternalStore(
    noop,
    () => {
      const d = new Date(iso);
      const now = new Date();
      const time = d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
      const day = (x: Date) => x.toLocaleDateString("pt-BR");
      if (day(d) === day(now)) return `hoje às ${time}`;
      if (day(d) === day(new Date(now.getTime() + 86_400_000))) return `amanhã às ${time}`;
      return d.toLocaleDateString("pt-BR", { day: "numeric", month: "long" });
    },
    () => "",
  );
  return <time dateTime={iso}>{text}</time>;
}
