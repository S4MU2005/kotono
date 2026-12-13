import type { UiLocale } from "../locales";
import { en } from "./en";
import { pt, type Messages } from "./pt";

export type { Messages };
export const MESSAGES: Record<UiLocale, Messages> = { pt, en };

/** Troca {variáveis} no texto: format("{n} dias", { n: 3 }) → "3 dias". */
export function format(template: string, vars: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in vars ? String(vars[key]) : match));
}
