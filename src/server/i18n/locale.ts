import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { locale as localeParam } from "next/root-params";
import { DEFAULT_UI_LOCALE, isUiLocale, localizePath, UI_LOCALE_COOKIE, type UiLocale } from "@/modules/i18n/locales";

/** Idioma da interface em Server Components (segmento da URL). */
export async function getUiLocale(): Promise<UiLocale> {
  const value = await localeParam();
  return isUiLocale(value) ? value : DEFAULT_UI_LOCALE;
}

/** Em Server Actions e Route Handlers (sem root params): o cookie que o proxy mantém igual à URL. */
export async function getUiLocaleFromCookie(): Promise<UiLocale> {
  const value = (await cookies()).get(UI_LOCALE_COOKIE)?.value;
  return isUiLocale(value) ? value : DEFAULT_UI_LOCALE;
}

/** redirect() com o idioma atual (Server Components). */
export async function localeRedirect(path: string): Promise<never> {
  redirect(localizePath(path, await getUiLocale()));
}

/** redirect() com o idioma atual (Server Actions). */
export async function actionRedirect(path: string): Promise<never> {
  redirect(localizePath(path, await getUiLocaleFromCookie()));
}
