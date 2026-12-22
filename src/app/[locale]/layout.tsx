import { locale as localeParam } from "next/root-params";
import { ThemeScript } from "@/components/theme/theme-script";
import { BCP47, isUiLocale, UI_LOCALES, DEFAULT_UI_LOCALE } from "@/modules/i18n/locales";
import { MESSAGES } from "@/modules/i18n/messages";
import { I18nProvider } from "@/components/i18n/i18n-provider";
import { siteUrl } from "@/lib/site-url";
import { fontVariables } from "../fonts";
import "../globals.css";

export async function generateMetadata() {
  const value = await localeParam();
  const locale = isUiLocale(value) ? value : DEFAULT_UI_LOCALE;
  const t = MESSAGES[locale];
  return {
    metadataBase: siteUrl(),
    title: "Kotono",
    description: t.meta.description,
    openGraph: {
      type: "website",
      siteName: "Kotono",
      locale: BCP47[locale].replace("-", "_"),
      images: [{ url: `/og-${locale}.png`, width: 1200, height: 630, alt: `Kotono. ${t.home.tagline}` }],
    },
    twitter: { card: "summary_large_image" },
  };
}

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
      <body className="flex min-h-full flex-col bg-paper text-body text-ink">
        <I18nProvider locale={locale} messages={MESSAGES[locale]}>
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
