import type { LocalizedText } from "@/modules/content/schema";
import type { InstructionLocale } from "./locales";

/** Texto do conteúdo no idioma das explicações; cai no pt-BR (fonte) quando a tradução ainda não existe. */
export function pickText(text: LocalizedText, locale: InstructionLocale): string {
  return text[locale] ?? text["pt-BR"];
}

/** O texto existe no idioma pedido (sem cair no pt-BR)? */
export function hasText(text: LocalizedText, locale: InstructionLocale): boolean {
  return Boolean(text[locale]);
}
