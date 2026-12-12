/**
 * Tokens de cor do Kotono. Fonte da verdade: docs/DESIGN_SYSTEM.md.
 * Os mesmos valores são declarados como variáveis CSS em src/app/globals.css.
 */
export const COLOR_TOKENS = [
  "paper",
  "sheet",
  "ink",
  "ink-muted",
  "ai",
  "grid",
  "matcha",
  "shu",
  "yamabuki",
] as const;

export type ColorToken = (typeof COLOR_TOKENS)[number];
export type Theme = "light" | "dark";

/** Tokens usados como texto e que precisam de contraste AA sobre as superfícies. */
export const TEXT_TOKENS = ["ink", "ink-muted", "ai", "matcha", "shu", "yamabuki"] as const;
export const SURFACE_TOKENS = ["paper", "sheet"] as const;

export const tokens: Record<Theme, Record<ColorToken, string>> = {
  light: {
    paper: "#F6F7F9",
    sheet: "#FFFFFF",
    ink: "#1B2233",
    "ink-muted": "#5B6478",
    ai: "#2F4A8A",
    grid: "#D9DEE8",
    matcha: "#3E7B4F",
    shu: "#B8452F",
    yamabuki: "#8F6A08",
  },
  dark: {
    paper: "#14171F",
    sheet: "#1C2029",
    ink: "#E8EBF2",
    "ink-muted": "#9AA3B5",
    ai: "#8FA8E8",
    grid: "#2C3240",
    matcha: "#7FC08F",
    shu: "#F0907A",
    yamabuki: "#E3B84A",
  },
};
