"use client";

import { useI18n } from "@/components/i18n/i18n-provider";

const SPECIAL: Record<string, "silent" | "pause" | "long"> = { ㅇ: "silent", っ: "pause", ッ: "pause", ー: "long" };

/** Leitura de um caractere. ㅇ, っ e ー não têm uma leitura em letras: a interface explica o que fazem. */
export function useReading() {
  const { t } = useI18n();
  return ({ text, romanization }: { text: string; romanization?: string }, size: "short" | "full" = "full"): string => {
    const special = SPECIAL[text];
    return special ? t.library.reading[size][special] : (romanization ?? "");
  };
}

/** っ e ー sozinhos não têm som para tocar. */
export const hasSound = (char: string): boolean => !"っッー".includes(char);
