import { cache, Suspense } from "react";
import { AppShell, StudyLanguage } from "@/components/nav/app-shell";
import { signOut } from "@/server/actions/auth";
import { createSupabaseServerClient, getCurrentUserId } from "@/server/db/supabase-server";
import { getMessages } from "@/server/i18n/messages";
import { getActiveLearning } from "@/server/learning/dashboard";

/** Uma leitura só: o idioma aparece no menu do desktop e no topo do celular. */
const activeLanguage = cache(async () => {
  const db = (await getCurrentUserId()) ? await createSupabaseServerClient() : null;
  return db ? ((await getActiveLearning(db))?.active.language ?? null) : null;
});

/** Depende da sessão: fica no próprio Suspense para o menu não esperar. Sem sessão, a página redireciona. */
async function ActiveLanguage() {
  const t = await getMessages();
  const language = await activeLanguage();
  return language ? <StudyLanguage language={language} t={t} /> : null;
}

export default async function AppLayout({ children }: LayoutProps<"/[locale]">) {
  const t = await getMessages();
  return (
    <AppShell
      t={t}
      signOut={signOut}
      language={
        <Suspense fallback={null}>
          <ActiveLanguage />
        </Suspense>
      }
    >
      {children}
    </AppShell>
  );
}
