/** Idiomas da interface (segmento da URL) e das explicações pedagógicas. Ver docs/STRATEGY_REVISION.md §11. */
export const UI_LOCALES = ["pt", "en"] as const;
export type UiLocale = (typeof UI_LOCALES)[number];

export const INSTRUCTION_LOCALES = ["pt-BR", "en"] as const;
export type InstructionLocale = (typeof INSTRUCTION_LOCALES)[number];

export const DEFAULT_UI_LOCALE: UiLocale = "pt";
export const UI_LOCALE_COOKIE = "kotono-ui";

/** Tag BCP 47 para <html lang> e formatação de datas. */
export const BCP47: Record<UiLocale, string> = { pt: "pt-BR", en: "en" };

/** Idioma de explicação padrão para cada idioma de interface. */
export const DEFAULT_INSTRUCTION: Record<UiLocale, InstructionLocale> = { pt: "pt-BR", en: "en" };

export function isUiLocale(value: unknown): value is UiLocale {
  return typeof value === "string" && (UI_LOCALES as readonly string[]).includes(value);
}

/** Escolhe o idioma pela preferência do navegador: português → pt; o resto → en. */
export function localeFromAcceptLanguage(header: string | null): UiLocale {
  if (!header) return DEFAULT_UI_LOCALE;
  const first = header
    .split(",")
    .map((part) => {
      const [tag, q] = part.trim().split(";q=");
      return { tag: tag.toLowerCase(), q: q ? Number(q) : 1 };
    })
    .sort((a, b) => b.q - a.q)
    .find((x) => x.tag);
  if (!first) return DEFAULT_UI_LOCALE;
  return first.tag.startsWith("pt") ? "pt" : "en";
}

/** Prefixa o caminho com o idioma: ("/learn", "en") → "/en/learn". */
export function localizePath(path: string, locale: UiLocale): string {
  if (!path.startsWith("/")) return path;
  const clean = stripLocale(path);
  return clean === "/" ? `/${locale}` : `/${locale}${clean}`;
}

/** Remove o prefixo de idioma: "/en/learn" → "/learn". */
export function stripLocale(path: string): string {
  const match = /^\/(pt|en)(?=\/|$|\?)/.exec(path);
  if (!match) return path;
  const rest = path.slice(match[0].length);
  return rest === "" || rest.startsWith("?") ? `/${rest}` : rest;
}

export function localeOfPath(path: string): UiLocale | null {
  const match = /^\/(pt|en)(?=\/|$)/.exec(path);
  return match ? (match[1] as UiLocale) : null;
}
