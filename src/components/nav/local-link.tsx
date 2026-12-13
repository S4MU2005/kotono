"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import type { ComponentProps } from "react";
import { DEFAULT_UI_LOCALE, isUiLocale, localizePath, type UiLocale } from "@/modules/i18n/locales";

export function useUiLocale(): UiLocale {
  const params = useParams<{ locale?: string }>();
  return isUiLocale(params?.locale) ? params.locale : DEFAULT_UI_LOCALE;
}

/** Caminho com o idioma atual, para router.push e afins. */
export function useLocalePath() {
  const locale = useUiLocale();
  return (path: string) => localizePath(path, locale);
}

/** Link que acrescenta o idioma atual ao caminho ("/learn" → "/pt/learn"). */
export function LocalLink({ href, ...props }: ComponentProps<typeof Link> & { href: string }) {
  const locale = useUiLocale();
  return <Link href={localizePath(href, locale)} {...props} />;
}
