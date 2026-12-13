import { localeRedirect } from "@/server/i18n/locale";
import { LocalLink as Link } from "@/components/nav/local-link";
import { Suspense } from "react";
import { catalog } from "@/server/content/catalog";
import { getProgress, isUnlocked, type LessonStatus } from "@/server/learning/queries";
import { createSupabaseServerClient, getCurrentUserId } from "@/server/db/supabase-server";
import { getLearningLanguages } from "@/server/learning/dashboard";

export const metadata = { title: "Trilha — Kotono" };

const STATUS_LABEL: Record<LessonStatus | "locked", string> = {
  not_started: "Começar",
  in_progress: "Continuar",
  completed: "Concluída",
  mastered: "Dominada",
  locked: "Bloqueada",
};

async function Path() {
  const userId = await getCurrentUserId();
  const db = await createSupabaseServerClient();
  if (!userId || !db) return localeRedirect("/login");
  const languages = await getLearningLanguages(db);
  if (languages.length === 0) return localeRedirect("/onboarding");
  const progress = await getProgress();
  // Idiomas do aluno primeiro, na ordem em que ele começou.
  const order = (lang: string) => {
    const i = languages.findIndex((l) => l.language === lang);
    return i === -1 ? 99 : i;
  };
  const courses = [...catalog.courses()].sort((a, b) => order(a.language) - order(b.language));

  return (
    <div className="flex flex-col gap-12">
      {courses.map((course) => (
        <section key={course.language} className="flex flex-col gap-6" aria-labelledby={`course-${course.language}`}>
          <div className="flex flex-col gap-1">
            <h2 id={`course-${course.language}`} className="text-h2">
              {course.language === "ja" ? "Japonês" : "Coreano"} · {course.level.title["pt-BR"]}
            </h2>
            <p className="text-ink-muted">{course.level.canDo["pt-BR"]}</p>
          </div>
          {course.units.map((unit) => (
            <div key={unit.id} className="flex flex-col gap-3">
              <h3 className="font-semibold">{unit.title["pt-BR"]}</h3>
              <ol className="flex flex-col divide-y divide-grid rounded-[var(--radius-panel)] bg-sheet">
                {unit.lessons.map((lesson) => {
                  const p = progress.get(lesson.id);
                  const unlocked = isUnlocked(lesson, progress);
                  const status: LessonStatus | "locked" = !unlocked && !p ? "locked" : p?.status ?? "not_started";
                  return (
                    <li key={lesson.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                      <div className="flex flex-col">
                        <span className="font-semibold">{lesson.position <= 7 ? `${unit.position}.${lesson.position} ` : ""}{lesson.title["pt-BR"]}</span>
                        <span className="text-small text-ink-muted">{lesson.canDo["pt-BR"]}</span>
                      </div>
                      {status === "locked" ? (
                        <span className="text-small text-ink-muted">Conclua a aula anterior</span>
                      ) : (
                        <Link
                          href={`/learn/${lesson.id}`}
                          className={`min-h-11 rounded-[var(--radius-control)] px-4 py-2.5 text-small font-semibold ${
                            status === "completed" || status === "mastered" ? "border border-grid text-ink-muted" : "bg-ai text-on-ai"
                          }`}
                        >
                          {status === "completed" || status === "mastered" ? `${STATUS_LABEL[status]} · Refazer` : STATUS_LABEL[status]}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
          <p className="text-small text-ink-muted">Próximas unidades em preparação. O conteúdo ainda não foi revisado por falantes nativos.</p>
        </section>
      ))}
    </div>
  );
}

export default function LearnPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-6 py-12">
      <h1 className="text-h1 font-semibold">Trilha</h1>
      <Suspense fallback={<p className="text-ink-muted">Carregando…</p>}>
        <Path />
      </Suspense>
    </main>
  );
}
