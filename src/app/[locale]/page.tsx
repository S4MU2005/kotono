import type { Metadata } from "next";
import { Curriculum } from "@/components/landing/curriculum";
import { Hero } from "@/components/landing/hero";
import { LanguageChoiceProvider } from "@/components/landing/language-choice";
import { LessonInside } from "@/components/landing/lesson-inside";
import { Mistake } from "@/components/landing/mistake";
import { Reviews } from "@/components/landing/reviews";
import { SiteHeader } from "@/components/landing/site-header";
import { SiteFooter, Status } from "@/components/landing/status";
import { getUiLocale } from "@/server/i18n/locale";
import { getMessages } from "@/server/i18n/messages";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getMessages();
  return {
    title: t.landing.metaTitle,
    description: t.landing.metaDescription,
    alternates: { canonical: `/${await getUiLocale()}`, languages: { "pt-BR": "/pt", en: "/en" } },
  };
}

export default function Home() {
  return (
    <LanguageChoiceProvider>
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <LessonInside />
        <Mistake />
        <Reviews />
        <Curriculum />
        <Status />
      </main>
      <SiteFooter />
    </LanguageChoiceProvider>
  );
}
