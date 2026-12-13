import { notFound } from "next/navigation";
import { OnboardingFlow } from "@/app/[locale]/(focus)/onboarding/onboarding-flow";
import { placementQuestions } from "@/modules/onboarding/placement";
import { catalog } from "@/server/content/catalog";

/** Pré-visualização do onboarding (só em desenvolvimento). Salvar exige login. */
export default function OnboardingPreview() {
  if (process.env.NODE_ENV === "production") notFound();
  return <OnboardingFlow placement={{ ja: placementQuestions(catalog.course("ja")!, "preview"), ko: placementQuestions(catalog.course("ko")!, "preview") }} />;
}
