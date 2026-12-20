import { LocalLink as Link } from "@/components/nav/local-link";
import { format, type Messages } from "@/modules/i18n/messages";
import type { LessonStatus } from "@/server/learning/queries";
import { currentLessonId, isDone } from "@/server/learning/path";

export type PathLesson = {
  id: string;
  /** "1.2" nas aulas; null na Missão. */
  number: string | null;
  title: string;
  canDo: string;
  glyph: string;
  isMission: boolean;
  status: LessonStatus | "locked";
  /** Missão concluída sem aprovação (ainda sem carimbo). */
  missionPending: boolean;
};
export type PathUnit = { id: string; number: number; title: string; lessons: PathLesson[] };
export type PathCourse = { language: "ja" | "ko"; title: string; canDo: string; units: PathUnit[] };

const NATIVE = { ja: "日本語", ko: "한국어" } as const;


function Seal({ lesson, language, current }: { lesson: PathLesson; language: "ja" | "ko"; current: boolean }) {
  const shape = lesson.isMission ? "rounded-[10px]" : language === "ja" ? "rounded-full" : "rounded-[8px]";
  const look = isDone(lesson)
    ? "-rotate-6 border-[3px] border-stamp bg-paper text-stamp"
    : current
      ? "bg-accent text-on-accent shadow-[0_10px_22px_-12px_rgb(var(--shadow)/0.6)]"
      : lesson.status === "locked"
        ? "border-[1.5px] border-dashed border-grid bg-paper text-ink-muted/60"
        : "border-2 border-ink/70 bg-sheet text-ink";
  return (
    <span aria-hidden lang={language} className={`relative z-10 grid size-14 shrink-0 place-items-center text-2xl ${current ? "ring-4 ring-accent/25" : ""} ${shape} ${look}`}>
      {lesson.glyph}
    </span>
  );
}

function statusText(lesson: PathLesson, t: Messages): { text: string; tone: string } | null {
  if (lesson.missionPending) return { text: t.path.missionPending, tone: "text-review" };
  if (lesson.status === "mastered") return { text: t.path.mastered, tone: "text-stamp" };
  if (lesson.status === "completed") return { text: lesson.isMission ? t.path.missionPassed : t.path.completed, tone: "text-stamp" };
  return null;
}

function Station({ lesson, language, current, t }: { lesson: PathLesson; language: "ja" | "ko"; current: boolean; t: Messages }) {
  const locked = lesson.status === "locked";
  const status = statusText(lesson, t);
  const body = (
    <>
      <Seal lesson={lesson} language={language} current={current} />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className={`font-semibold ${current ? "text-h2 leading-tight" : ""} ${locked ? "text-ink-muted" : ""}`}>
          {lesson.isMission ? lesson.title : `${lesson.number} ${lesson.title}`}
        </span>
        <span className="text-small text-ink-muted">{lesson.canDo}</span>
        {status ? <span className={`text-small font-semibold ${status.tone}`}>{status.text}</span> : null}
        {locked ? <span className="sr-only">{t.path.locked}</span> : null}
      </span>
      {current ? (
        <span className="hidden min-h-11 shrink-0 content-center rounded-[var(--radius-control)] bg-accent px-5 font-semibold text-on-accent sm:block">
          {lesson.status === "in_progress" ? t.path.continue : t.path.start}
        </span>
      ) : null}
    </>
  );
  const row = `flex items-center gap-4 py-3 ${current ? "py-5" : ""}`;
  return (
    <li>
      {locked ? (
        <div className={`${row} opacity-80`}>{body}</div>
      ) : (
        <Link href={`/learn/${lesson.id}`} className={`${row} group rounded-[var(--radius-panel)] -mx-3 px-3 hover:bg-sheet`}>
          {body}
        </Link>
      )}
    </li>
  );
}

/** A trilha, só apresentação: a página real e a pré-visualização /design/learn usam o mesmo componente. */
export function PathView({ courses, t }: { courses: PathCourse[]; t: Messages }) {
  return (
    <div className="flex flex-col gap-16">
      {courses.map((course) => {
        const current = currentLessonId(course);
        return (
          <section key={course.language} data-lang-theme={course.language} className="flex flex-col gap-8" aria-labelledby={`course-${course.language}`}>
            <header className="flex items-end gap-5 border-b border-grid pb-5">
              <span aria-hidden lang={course.language} className="text-display leading-none sm:text-[3.5rem]">
                {NATIVE[course.language]}
              </span>
              <div className="flex flex-col gap-1 pb-1">
                <h2 id={`course-${course.language}`} className="text-h2 font-semibold leading-tight">
                  <span className="sr-only">{t.common.languages[course.language]}: </span>
                  {course.title}
                </h2>
                <p className="text-ink-muted">{course.canDo}</p>
              </div>
            </header>
            {course.units.map((unit) => (
              <div key={unit.id} className="flex flex-col gap-2">
                <p className="text-small text-ink-muted">{format(t.path.unit, { number: unit.number })}</p>
                <h3 className="text-h2 font-semibold">{unit.title}</h3>
                <ol className="relative mt-2 flex flex-col">
                  {/* O fio que liga os carimbos da unidade. */}
                  <span aria-hidden className="absolute bottom-10 left-[27px] top-10 w-0.5 bg-grid" />
                  {unit.lessons.map((lesson) => (
                    <Station key={lesson.id} lesson={lesson} language={course.language} current={lesson.id === current} t={t} />
                  ))}
                </ol>
              </div>
            ))}
            <p className="text-small text-ink-muted">{t.path.upcoming}</p>
          </section>
        );
      })}
    </div>
  );
}
