"use client";

import { createContext, useContext, type ReactNode } from "react";
import { format, type Messages } from "@/modules/i18n/messages";
import type { InstructionLocale, UiLocale } from "@/modules/i18n/locales";
import { pickText } from "@/modules/i18n/content";
import type { LocalizedText } from "@/modules/content/schema";

type I18n = { locale: UiLocale; t: Messages; format: typeof format };

const I18nContext = createContext<I18n | null>(null);

export function I18nProvider({ locale, messages, children }: { locale: UiLocale; messages: Messages; children: ReactNode }) {
  return <I18nContext value={{ locale, t: messages, format }}>{children}</I18nContext>;
}

/** Textos da interface no idioma atual (componentes de cliente). */
export function useI18n(): I18n {
  const value = useContext(I18nContext);
  if (!value) throw new Error("useI18n precisa de <I18nProvider>");
  return value;
}

/** Idioma das explicações do conteúdo (gramática, feedback). Padrão: o da interface. */
const InstructionContext = createContext<InstructionLocale | null>(null);

export function InstructionProvider({ locale, children }: { locale: InstructionLocale; children: ReactNode }) {
  return <InstructionContext value={locale}>{children}</InstructionContext>;
}

export function useInstructionLocale(): InstructionLocale {
  const fromContext = useContext(InstructionContext);
  const { locale } = useI18n();
  return fromContext ?? (locale === "en" ? "en" : "pt-BR");
}

/** Função que escolhe o texto do conteúdo no idioma das explicações (com fallback pt-BR). */
export function useContentText() {
  const locale = useInstructionLocale();
  return (text: LocalizedText) => pickText(text, locale);
}
