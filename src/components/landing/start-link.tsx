import type { ReactNode } from "react";
import { LocalLink } from "@/components/nav/local-link";

/** Ação principal das páginas públicas, na cor do idioma escolhido. */
export function StartLink({ children, href = "/login" }: { children: ReactNode; href?: string }) {
  return (
    <LocalLink href={href} className="inline-flex min-h-12 w-fit items-center rounded-[var(--radius-control)] bg-accent px-7 font-semibold text-on-accent hover:opacity-90">
      {children}
    </LocalLink>
  );
}
