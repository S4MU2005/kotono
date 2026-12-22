import { ArrowDown, Lock, NotebookText } from "lucide-react";
import { LocalLink as Link } from "@/components/nav/local-link";
import { MixedText } from "@/components/dashboard/mixed-text";
import { Bone, Loading } from "@/components/dashboard/skeleton";
import { LessonContents } from "@/components/dashboard/target-sheet";
import type { InstructionLocale } from "@/modules/i18n/locales";
import { format, type Messages } from "@/modules/i18n/messages";
import type { PathData, PathLesson, PathUnit } from "@/server/learning/path";

type Lang = "ja" | "ko";
type Shared = { t: Messages; lang: Lang; instruction: InstructionLocale };

const PRIMARY = "inline-flex min-h-12 items-center justify-center rounded-[var(--radius-control)] bg-accent px-6 font-semibold text-on-accent hover:opacity-90";
const SECONDARY = "inline-flex min-h-11 items-center justify-center rounded-[var(--radius-control)] border border-grid bg-sheet px-4 text-small font-semibold hover:border-ai";
const QUIET = "inline-flex min-h-11 items-center gap-1.5 px-2 text-small text-ai underline-offset-4 hover:underline";

/** Nó da trilha: o carimbo da aula. Vermelho só quando foi conquistado. */
function Node({ lesson, lang }: { lesson: PathLesson; lang: Lang }) {
  const shape = lang === "ja" ? "rounded-full" : "rounded-[7px]";
  const look =
    lesson.state === "done" || lesson.state === "mastered"
      ? "-rotate-6 border-[3px] border-stamp bg-paper text-stamp"
      : lesson.state === "locked"
        ? "border-[1.5px] border-dashed border-ink-muted/50 bg-paper text-ink-muted"
        : "border-2 border-accent bg-accent text-on-accent";
  return (
    <span aria-hidden className="relative z-10 grid w-11 shrink-0 place-items-center">
      <span lang={lang} className={`grid place-items-center ${lesson.state === "locked" ? "size-9 text-lg" : "size-11 text-xl"} ${shape} ${look}`}>
        {lesson.glyph}
      </span>
    </span>
  );
}

function CurrentLesson({ lesson, t, lang, instruction }: Shared & { lesson: PathLesson }) {
  return (
    <div id="current-lesson" className="paper-card relative z-10 flex min-w-0 scroll-mt-6 flex-1 flex-col gap-5 rounded-[var(--radius-panel)] p-5 sm:p-6">
      <div className="flex flex-col gap-1">
        <p className="text-small font-semibold">{t.today.yourTurn}</p>
        <h3 className="text-h2 font-bold text-balance">
          <MixedText text={lesson.title} lang={lang} />
        </h3>
        <p>
          <MixedText text={lesson.canDo} lang={lang} />
        </p>
      </div>
      {lesson.preview ? (
        <div className="max-w-md">
          <LessonContents preview={lesson.preview} lang={lang} locale={instruction} t={t} />
        </div>
      ) : null}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Link href={`/learn/${lesson.id}`} className={`${PRIMARY} w-full sm:w-auto`}>
          {lesson.started ? t.today.continueLesson : t.today.startLesson}
        </Link>
        <span className="text-small text-ink-muted">{format(t.today.lessonMeta, { number: lesson.number, minutes: lesson.minutes })}</span>
      </div>
    </div>
  );
}

function LessonRow({ lesson, t, lang }: Omit<Shared, "instruction"> & { lesson: PathLesson }) {
  const locked = lesson.state === "locked";
  const done = lesson.state === "done" || lesson.state === "mastered";
  return (
    <div className={`flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 ${locked ? "min-h-9" : "min-h-11"}`}>
      <div className="flex min-w-0 flex-1 basis-56 flex-col">
        <h3 className={locked ? "text-ink-muted" : "font-semibold"}>
          <span className="mr-2 text-small font-normal text-ink-muted">{lesson.number}</span>
          <MixedText text={lesson.title} lang={lang} />
          {lesson.state === "mastered" ? <span className="ml-2 rounded-full border border-success px-2 py-0.5 text-small font-normal text-success">{t.today.mastered}</span> : null}
          {locked ? <span className="sr-only"> ({t.today.lockedState})</span> : null}
        </h3>
        {locked ? null : (
          <p className="text-small text-ink-muted">
            <MixedText text={lesson.canDo} lang={lang} />
          </p>
        )}
      </div>
      {done ? (
        <div className="-ml-2 flex items-center sm:ml-0">
          <Link href={`/learn/notes#${lesson.id}`} aria-label={format(t.today.lessonNotes, { number: lesson.number })} className={QUIET}>
            <NotebookText aria-hidden className="size-4" />
            {t.today.notesShort}
          </Link>
          <Link href={`/learn/${lesson.id}`} aria-label={format(t.today.redoLesson, { number: lesson.number })} className={QUIET}>
            {t.path.redo}
          </Link>
        </div>
      ) : lesson.state === "open" ? (
        <Link href={`/learn/${lesson.id}`} className={SECONDARY}>
          {lesson.started ? t.today.continueLesson : t.today.startLesson}
        </Link>
      ) : null}
    </div>
  );
}

/** A Missão fecha a unidade: moldura dupla de carimbo, com a cena e o que conseguir. */
function Mission({ lesson, showRule, t, lang, instruction }: Shared & { lesson: PathLesson; showRule: boolean }) {
  const passed = lesson.state === "done" || lesson.state === "mastered";
  const locked = lesson.state === "locked";
  const current = lesson.state === "current";
  return (
    <section
      id={current ? "current-lesson" : undefined}
      aria-label={lesson.title}
      className={`flex flex-col gap-5 rounded-[10px] border-2 p-5 outline-2 outline-offset-4 sm:flex-row sm:items-start sm:p-6 ${
        passed ? "border-stamp outline-stamp/40" : locked ? "border-dashed border-grid outline-transparent" : "border-accent bg-sheet outline-accent/50"
      }`}
    >
      <span
        aria-hidden
        lang={lang}
        className={`grid size-20 shrink-0 place-items-center rounded-[10px] text-[2.75rem] leading-none ${
          passed ? "-rotate-6 border-4 border-stamp text-stamp" : locked ? "border-2 border-dashed border-ink-muted/50 text-ink-muted" : "bg-accent text-on-accent"
        }`}
      >
        {lesson.glyph}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex flex-col gap-1">
          <h3 className="text-h2 font-bold text-balance">
            <MixedText text={lesson.title} lang={lang} />
          </h3>
          <p className={locked ? "text-ink-muted" : ""}>
            <MixedText text={lesson.canDo} lang={lang} />
          </p>
        </div>
        {current && lesson.preview ? <LessonContents preview={lesson.preview} lang={lang} locale={instruction} t={t} /> : null}
        {locked ? showRule ? (
          <p className="flex items-start gap-2 text-small text-ink-muted">
            <Lock aria-hidden className="mt-0.5 size-4 shrink-0" />
            {t.today.lockedMission}
          </p>
        ) : null : (
          <Link href={`/learn/${lesson.id}`} className={`self-start ${passed ? SECONDARY : PRIMARY}`}>
            {passed
              ? `${t.path.missionPassed} · ${t.path.redo}`
              : lesson.state === "mission_pending"
                ? t.path.missionPending
                : lesson.started
                  ? t.today.continueMission
                  : t.today.startMission}
          </Link>
        )}
      </div>
    </section>
  );
}

function Unit({ unit, showRule, showMissionRule, ...shared }: Shared & { unit: PathUnit; showRule: boolean; showMissionRule: boolean }) {
  const { t, lang } = shared;
  const lessons = unit.lessons.filter((l) => !l.isMission);
  const missions = unit.lessons.filter((l) => l.isMission);
  const untouched = lessons.every((l) => l.state === "locked");
  const firstLocked = lessons.find((l) => l.state === "locked")?.id;
  const rule = (
    <p className="flex items-start gap-2 text-small text-ink-muted">
      <Lock aria-hidden className="mt-0.5 size-4 shrink-0" />
      {t.today.lockedRule}
    </p>
  );
  return (
    <section aria-labelledby={unit.id} className="flex flex-col gap-6">
      <header className="flex flex-col gap-3 border-b-2 border-ink pb-4">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <div className="flex flex-col gap-1">
            <p className="text-small text-ink-muted">{format(t.today.unitName, { number: unit.position })}</p>
            <h2 id={unit.id} className="text-h2 font-bold">
              <MixedText text={unit.title} lang={lang} />
            </h2>
          </div>
          <div className="flex flex-col gap-1.5">
            <p className="text-small">{format(t.today.unitProgress, { done: unit.stamped, total: unit.lessons.length })}</p>
            <div aria-hidden className="flex gap-1">
              {unit.lessons.map((l, i) => (
                <span key={l.id} className={`h-2 w-5 rounded-[2px] ${i < unit.stamped ? "bg-stamp" : "bg-grid"}`} />
              ))}
            </div>
          </div>
        </div>
        <p className="max-w-prose text-ink-muted">
          <MixedText text={unit.canDo} lang={lang} />
        </p>
      </header>

      {untouched ? (
        <>
          {showRule ? rule : null}
          <ol className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {lessons.map((l) => (
              <li key={l.id} className="flex items-center gap-4">
                <Node lesson={l} lang={lang} />
                <LessonRow lesson={l} t={t} lang={lang} />
              </li>
            ))}
          </ol>
        </>
      ) : (
        <ol className="relative flex flex-col gap-3 before:absolute before:top-4 before:bottom-4 before:left-[21px] before:w-0.5 before:bg-grid">
          {lessons.map((l) => (
            <li key={l.id} className="flex flex-col gap-4">
              {showRule && l.id === firstLocked ? <div className="pl-15">{rule}</div> : null}
              <div className={`flex items-start ${l.state === "current" ? "flex-col gap-3 sm:flex-row sm:gap-4" : "gap-4"}`}>
                <Node lesson={l} lang={lang} />
                {l.state === "current" ? <CurrentLesson lesson={l} {...shared} /> : <LessonRow lesson={l} t={t} lang={lang} />}
              </div>
            </li>
          ))}
        </ol>
      )}
      {missions.map((m) => (
        <Mission key={m.id} lesson={m} showRule={showMissionRule} {...shared} />
      ))}
    </section>
  );
}

/** A trilha de um idioma: a aula da vez aberta, as feitas com carimbo e as fechadas em linhas curtas. */
export function PathView({ path, t, instruction }: { path: PathData; t: Messages; instruction: InstructionLocale }) {
  // O motivo das aulas fechadas aparece uma vez, na primeira unidade que tem alguma.
  const ruleUnit = path.units.find((u) => u.lessons.some((l) => l.state === "locked" && !l.isMission))?.id;
  const missionRuleUnit = path.units.find((u) => u.lessons.some((l) => l.state === "locked" && l.isMission))?.id;
  const all = path.units.flatMap((u) => u.lessons);
  // Com várias aulas feitas, a da vez fica longe do topo.
  const jump = all.findIndex((l) => l.state === "current") > 2;
  return (
    <div data-lang-theme={path.language} className="flex flex-col gap-14">
      <div className="flex flex-col gap-1">
        <p className="max-w-prose text-lg">
          {t.common.languages[path.language]}, {path.levelTitle.toLocaleLowerCase()}. {path.levelCanDo}
        </p>
        {jump ? (
          <a href="#current-lesson" className={`${PRIMARY} mt-3 mb-1 gap-2 self-start`}>
            <ArrowDown aria-hidden className="size-5" />
            {t.today.jumpToCurrent}
          </a>
        ) : null}
        {path.openedAny ? (
          <Link href="/learn/notes" className="inline-flex min-h-11 items-center gap-2 self-start text-ai underline underline-offset-4">
            <NotebookText aria-hidden className="size-5 shrink-0" />
            {t.today.notesLink}
          </Link>
        ) : null}
      </div>
      {path.units.map((unit) => (
        <Unit key={unit.id} unit={unit} showRule={unit.id === ruleUnit} showMissionRule={unit.id === missionRuleUnit} t={t} lang={path.language} instruction={instruction} />
      ))}
      <p className="text-small text-ink-muted">{t.path.upcoming}</p>
    </div>
  );
}

export function PathSkeleton({ label }: { label: string }) {
  return (
    <Loading label={label} className="flex flex-col gap-10">
      <Bone className="h-6 w-2/3" />
      <div className="flex flex-col gap-3 border-b-2 border-grid pb-4">
        <Bone className="h-8 w-1/2" />
        <Bone className="h-5 w-3/4" />
      </div>
      <div className="flex gap-4">
        <Bone className="size-11 shrink-0 rounded-full" />
        <Bone className="h-72 flex-1" />
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-center gap-4">
          <Bone className="size-11 shrink-0 rounded-full" />
          <Bone className="h-5 w-1/2" />
        </div>
      ))}
    </Loading>
  );
}
