import type { InstructionLocale } from "@/modules/i18n/locales";

/** Todos os textos localizados (objetos com "pt-BR") dentro de um valor de conteúdo. */
export function localizedTexts(value: unknown, out: Record<string, string>[] = []): Record<string, string>[] {
  if (Array.isArray(value)) {
    for (const v of value) localizedTexts(v, out);
  } else if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    if (typeof obj["pt-BR"] === "string") out.push(obj as Record<string, string>);
    else for (const v of Object.values(obj)) localizedTexts(v, out);
  }
  return out;
}

/** Fração dos textos localizados que existe no idioma pedido (pt-BR é a fonte: sempre 1). */
export function coverage(value: unknown, locale: InstructionLocale): { total: number; translated: number; ratio: number } {
  const texts = localizedTexts(value);
  const translated = texts.filter((t) => Boolean(t[locale])).length;
  return { total: texts.length, translated, ratio: texts.length ? translated / texts.length : 1 };
}
