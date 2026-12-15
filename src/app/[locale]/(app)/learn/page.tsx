import { getMessages } from "@/server/i18n/messages";
import { localeRedirect } from "@/server/i18n/locale";
import { LocalLink as Link } from "@/components/nav/local-link";
import { Suspense } from "react";
import { catalog } from "@/server/content/catalog";
import { getProgress, isStamped, isUnlocked, type LessonStatus } from "@/server/learning/queries";
import { createSupabaseServerClient, getCurrentUserId } from "@/server/db/supabase-server";
import { getLearningLanguages } from "@/server/learning/dashboard";
import { masteredLessonIds } from "@/server/learning/journey";
import { getInstructionLocale } from "@/server/i18n/instruction";
import { pickText } from "@/modules/i18n/content";

export async function generateMetadata() {
  const t = await getMessages();
  return { title: t.meta.path };
}

async function Path() {
  const t = await getMessages();
  const inst = await getInstructionLocale();
  const STATUS_LABEL: Record<Exclude<LessonStatus, never>, string> = {
    not_started: t.path.start,
    in_progress: t.path.continue,
    completed: t.path.completed,
    mastered: t.path.mastered,
  };
  const userId = await getCurrentUserId();
  const db = await createSupabaseServerClient();
  if (!userId || !db) return localeRedirect("/login");
  const languages = await getLearningLanguages(db);
  if (languages.length === 0) return localeRedirect("/onboarding");
  const [progress, mastered] = await Promise.all([getProgress(), masteredLessonIds(db)]);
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
              {t.common.languages[course.language]} · {pickText(course.level.title, inst)}
            </h2>
            <p className="text-ink-muted">{pickText(course.level.canDo, inst)}</p>
          </div>
          {course.units.map((unit) => (
            <div key={unit.id} className="flex flex-col gap-3">
              <h3 className="font-semibold">{pickText(unit.title, inst)}</h3>
              <ol className="flex flex-col divide-y divide-grid rounded-[var(--radius-panel)] bg-sheet">
                {unit.lessons.map((lesson) => {
                  const p = progress.get(lesson.id);
                  const unlocked = isUnlocked(lesson, progress);
                  const status: LessonStatus | "locked" = !unlocked && !p ? "locked" : p?.status === "completed" && mastered.has(lesson.id) ? "mastered" : (p?.status ?? "not_started");
                  const missionPending = Boolean(lesson.isAssessment && (status === "completed" || status === "mastered") && !isStamped(lesson, progress));
                  return (
                    <li key={lesson.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                      <div className="flex flex-col">
                        <span className="font-semibold">{!lesson.isAssessment ? `${unit.position}.${lesson.position} ` : ""}{pickText(lesson.title, inst)}</span>
                        <span className="text-small text-ink-muted">{pickText(lesson.canDo, inst)}</span>
                      </div>
                      {status === "locked" ? (
                        <span className="text-small text-ink-muted">{t.path.locked}</span>
                      ) : (
                        <Link
                          href={`/learn/${lesson.id}`}
                          className={`min-h-11 rounded-[var(--radius-control)] px-4 py-2.5 text-small font-semibold ${
                            !missionPending && (status === "completed" || status === "mastered") ? "border border-grid text-ink-muted" : "bg-ai text-on-ai"
                          }`}
                        >
                          {missionPending
                            ? t.path.missionPending
                            : status === "completed" || status === "mastered"
                              ? `${lesson.isAssessment ? t.path.missionPassed : STATUS_LABEL[status]} · ${t.path.redo}`
                              : STATUS_LABEL[status]}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
          <p className="text-small text-ink-muted">{t.path.upcoming}</p>
        </section>
      ))}
    </div>
  );
}

export default async function LearnPage() {
  const t = await getMessages();
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-6 py-12">
      <h1 className="text-h1 font-semibold">{t.path.title}</h1>
      <Suspense fallback={<p className="text-ink-muted">{t.common.loading}</p>}>
        <Path />
      </Suspense>
    </main>
  );
}
