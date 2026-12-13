import type { Metadata } from "next";
import { locale as localeParam } from "next/root-params";
import { ThemeScript } from "@/components/theme/theme-script";
import { BCP47, isUiLocale, UI_LOCALES, DEFAULT_UI_LOCALE } from "@/modules/i18n/locales";
import { fontVariables } from "../fonts";
import "../globals.css";

export const metadata: Metadata = {
  title: "Kotono",
  description: "Japonês e coreano do zero à conversa. / Japanese and Korean, from zero to real conversation.",
};

export async function generateStaticParams() {
  return UI_LOCALES.map((locale) => ({ locale }));
}

export default async function RootLayout({ children }: LayoutProps<"/[locale]">) {
  const value = await localeParam();
  const locale = isUiLocale(value) ? value : DEFAULT_UI_LOCALE;
  return (
    <html lang={BCP47[locale]} className={`${fontVariables} h-full antialiased`} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className="flex min-h-full flex-col bg-paper text-body text-ink">{children}</body>
    </html>
  );
}
