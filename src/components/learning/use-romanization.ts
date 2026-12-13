"use client";

import { useSyncExternalStore } from "react";

/**
 * Mostrar ou não a romanização em diálogos, vocabulário e shadowing. A escolha fica no aparelho
 * (localStorage "kotono-roman"). A apresentação de caracteres sempre mostra a leitura, porque é onde ela ensina.
 */
const KEY = "kotono-roman";
const listeners = new Set<() => void>();

function read() {
  return typeof window === "undefined" ? true : localStorage.getItem(KEY) !== "off";
}

export function setRomanization(on: boolean) {
  if (on) localStorage.removeItem(KEY);
  else localStorage.setItem(KEY, "off");
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useRomanization() {
  const show = useSyncExternalStore(subscribe, read, () => true);
  return { show, setShow: setRomanization };
}
