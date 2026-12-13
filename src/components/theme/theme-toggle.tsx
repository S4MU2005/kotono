"use client";

import { useId, useSyncExternalStore } from "react";
import { useI18n } from "@/components/i18n/i18n-provider";

type ThemeChoice = "system" | "light" | "dark";

const OPTIONS: { value: ThemeChoice; key: "themeSystem" | "themeLight" | "themeDark" }[] = [
  { value: "system", key: "themeSystem" },
  { value: "light", key: "themeLight" },
  { value: "dark", key: "themeDark" },
];

const STORAGE_KEY = "kotono-theme";
const listeners = new Set<() => void>();

function readTheme(): ThemeChoice {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved === "light" || saved === "dark" ? saved : "system";
}

function writeTheme(next: ThemeChoice) {
  const root = document.documentElement;
  if (next === "system") {
    localStorage.removeItem(STORAGE_KEY);
    root.removeAttribute("data-theme");
  } else {
    localStorage.setItem(STORAGE_KEY, next);
    root.setAttribute("data-theme", next);
  }
  listeners.forEach((notify) => notify());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function ThemeToggle() {
  const choice = useSyncExternalStore<ThemeChoice>(subscribe, readTheme, () => "system");
  const name = useId();
  const { t } = useI18n();

  return (
    <fieldset className="flex items-center gap-1 rounded-[var(--radius-control)] border border-grid p-1">
      <legend className="sr-only">{t.prefs.theme}</legend>
      {OPTIONS.map((option) => (
        <label
          key={option.value}
          className="cursor-pointer rounded-[6px] px-3 py-1.5 text-small has-[:checked]:bg-ai has-[:checked]:text-on-ai has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ai"
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={choice === option.value}
            onChange={() => writeTheme(option.value)}
            className="sr-only"
          />
          {t.prefs[option.key]}
        </label>
      ))}
    </fieldset>
  );
}
