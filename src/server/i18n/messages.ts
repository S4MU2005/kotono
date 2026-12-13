import "server-only";
import { MESSAGES, type Messages } from "@/modules/i18n/messages";
import { getUiLocale, getUiLocaleFromCookie } from "./locale";

/** Textos da interface em Server Components (idioma da URL). */
export async function getMessages(): Promise<Messages> {
  return MESSAGES[await getUiLocale()];
}

/** Textos da interface em Server Actions (idioma do cookie). */
export async function getActionMessages(): Promise<Messages> {
  return MESSAGES[await getUiLocaleFromCookie()];
}
