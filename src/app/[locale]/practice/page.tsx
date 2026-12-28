import "@fontsource-variable/noto-sans-sc";
import { Suspense } from "react";
import { getUiLocale, localeRedirect } from "@/server/i18n/locale";
import { getCurrentUserId } from "@/server/db/supabase-server";
import { getPublicSupabaseEnv } from "@/lib/supabase/env";
import { Studio } from "@/components/practice/studio";

async function Notebook() {
  const owner = await getCurrentUserId();
  if (getPublicSupabaseEnv() && !owner) return localeRedirect("/login");
  return <Studio locale={await getUiLocale()} owner={owner} />;
}
export default function PracticePage() {
  return (
    <Suspense fallback={<main aria-busy="true">Kotono…</main>}>
      <Notebook />
    </Suspense>
  );
}
