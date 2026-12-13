import { getMessages } from "@/server/i18n/messages";
import { localeRedirect } from "@/server/i18n/locale";
import { Suspense } from "react";
import { placementQuestions } from "@/modules/onboarding/placement";
import { catalog } from "@/server/content/catalog";
import { getCurrentUserId } from "@/server/db/supabase-server";
import { OnboardingFlow } from "./onboarding-flow";

export async function generateMetadata() {
  const t = await getMessages();
  return { title: t.meta.onboarding };
}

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
    <Suspense fallback={<p className="px-6 py-12 text-ink-muted">…</p>}>
      <Onboarding />
    </Suspense>
  );
}
