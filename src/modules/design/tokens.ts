/**
 * Tokens de cor do Kotono — identidade "papel, tinta e carimbo" (fase 3).
 * Fonte da verdade: docs/DESIGN_SYSTEM.md. Os mesmos valores estão em src/app/globals.css.
 */
export const COLOR_TOKENS = [
  "paper",
  "sheet",
  "ink",
  "ink-muted",
  "ai",
  "celadon",
  "grid",
  "success",
  "stamp",
  "review",
  "miss",
] as const;

export type ColorToken = (typeof COLOR_TOKENS)[number];
export type Theme = "light" | "dark";

/** Tokens usados como texto e que precisam de contraste AA sobre as superfícies. */
export const TEXT_TOKENS = ["ink", "ink-muted", "ai", "success", "stamp", "review", "miss"] as const;
export const SURFACE_TOKENS = ["paper", "sheet"] as const;

/** Pares texto-sobre-destaque (cabeçalhos por idioma, botões). */
export const ACCENT_PAIRS: { text: ColorToken | "white"; background: ColorToken }[] = [
  { text: "white", background: "ai" },
  { text: "ink", background: "celadon" },
  { text: "white", background: "stamp" },
];

export const tokens: Record<Theme, Record<ColorToken, string>> = {
  light: {
    paper: "#F7F3E9",
    sheet: "#FFFDF8",
    ink: "#19212E",
    "ink-muted": "#5E5A52",
    ai: "#243B64",
    celadon: "#8CB5A2",
    grid: "#E3DAC7",
    success: "#3F6E5E",
    stamp: "#BA4939",
    review: "#805F07",
    miss: "#4A5468",
  },
  dark: {
    paper: "#161A22",
    sheet: "#1F242E",
    ink: "#EDE8DC",
    "ink-muted": "#A9A396",
    ai: "#9DB2E0",
    celadon: "#3B5F52",
    grid: "#323845",
    success: "#8FC5AE",
    stamp: "#E58C7B",
    review: "#E3B84A",
    miss: "#B3BACB",
  },
};
