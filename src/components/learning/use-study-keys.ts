"use client";

import { useEffect, useRef } from "react";

function isTextField(el: EventTarget | null) {
  if (el instanceof HTMLTextAreaElement) return true;
  return el instanceof HTMLInputElement && !["checkbox", "radio", "button"].includes(el.type);
}

const modified = (e: KeyboardEvent) => e.ctrlKey || e.metaKey || e.altKey;

/** Opções com algarismos ficam sem atalho: "3" escolheria a terceira opção, e não a resposta 3. */
export const hasDigit = (texts: string[]) => texts.some((text) => /\d/.test(text));

/** Teclas 1 a 9 escolhem uma opção (nunca enquanto o aluno digita). `count` 0 desliga. */
export function useNumberKeys(count: number, onPick: (index: number) => void) {
  const latest = useRef(onPick);
  useEffect(() => {
    latest.current = onPick;
  });
  useEffect(() => {
    if (count === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (isTextField(e.target) || modified(e) || e.repeat) return;
      const n = Number(e.key);
      if (!Number.isInteger(n) || n < 1 || n > count) return;
      e.preventDefault();
      // O foco pode estar em outra opção (clicada antes): sem isto, o Enter seguinte escolheria aquela.
      if (document.activeElement instanceof HTMLElement && document.activeElement.getAttribute("role") === "radio") document.activeElement.blur();
      latest.current(n - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [count]);
}

/**
 * Enter faz a ação principal da tela. `onEnter` devolve false quando não há o que fazer, e a tecla
 * segue seu caminho normal. Botões, links e menus com o foco ficam com o próprio Enter; o campo de texto, também.
 */
export function useEnterKey(onEnter: () => boolean) {
  const latest = useRef(onEnter);
  useEffect(() => {
    latest.current = onEnter;
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || e.isComposing || e.defaultPrevented || modified(e)) return;
      if (isTextField(e.target) || !(e.target instanceof Element)) return;
      const control = e.target.closest("button, a, audio, [data-own-enter]");
      const chosen = control?.getAttribute("role") === "radio" && control.getAttribute("aria-checked") === "true";
      if (control && !chosen) {
        // Segurar a tecla não pode verificar e já pular a correção.
        if (e.repeat) e.preventDefault();
        return;
      }
      if (e.repeat) return;
      if (latest.current()) e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}
