import { localeRedirect } from "@/server/i18n/locale";
import { Suspense } from "react";
import { placementQuestions } from "@/modules/onboarding/placement";
import { catalog } from "@/server/content/catalog";
import { getCurrentUserId } from "@/server/db/supabase-server";
import { OnboardingFlow } from "./onboarding-flow";

export const metadata = { title: "Começar — Kotono" };

async function Onboarding() {
  const userId = await getCurrentUserId();
  if (!userId) return localeRedirect("/login");
  const ja = catalog.course("ja")!;
  const ko = catalog.course("ko")!;
  return (
    <OnboardingFlow
      placement={{
        ja: placementQuestions(ja, userId),
        ko: placementQuestions(ko, userId),
      }}
    />
  );
}

export default function OnboardingPage() {
  return (
    <Suspense fallback={<p className="px-6 py-12 text-ink-muted">Carregando…</p>}>
      <Onboarding />
    </Suspense>
  );
}
