import {
  Atkinson_Hyperlegible_Next,
  Gowun_Dodum,
  Klee_One,
  Noto_Sans_JP,
  Noto_Sans_KR,
} from "next/font/google";

/** Interface em alfabeto latino: legibilidade máxima. */
export const fontSans = Atkinson_Hyperlegible_Next({
  subsets: ["latin", "latin-ext"],
  variable: "--font-atkinson",
  display: "swap",
});

/** Japonês para aprender: forma de livro didático, mostra os traços. */
export const fontJa = Klee_One({
  weight: ["400", "600"],
  subsets: ["latin"],
  variable: "--font-klee",
  display: "swap",
  preload: false,
});

/** Coreano para aprender. */
export const fontKo = Gowun_Dodum({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-gowun",
  display: "swap",
  preload: false,
});

/** Japonês e coreano em textos de interface. */
export const fontJaUi = Noto_Sans_JP({
  subsets: ["latin"],
  variable: "--font-noto-jp",
  display: "swap",
  preload: false,
});

export const fontKoUi = Noto_Sans_KR({
  subsets: ["latin"],
  variable: "--font-noto-kr",
  display: "swap",
  preload: false,
});

export const fontVariables = [fontSans, fontJa, fontKo, fontJaUi, fontKoUi]
  .map((f) => f.variable)
  .join(" ");
