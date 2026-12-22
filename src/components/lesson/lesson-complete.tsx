"use client";

import { useState } from "react";
import type { MissedAnswer } from "@/components/exercises/exercise-runner";
import { MissedReview } from "@/components/exercises/missed-review";
import { useContentText, useI18n } from "@/components/i18n/i18n-provider";
import { MixedText } from "@/components/learning/mixed-text";
import { LocalLink as Link } from "@/components/nav/local-link";
import { COMPETENCES } from "@/modules/learning/competences";
import { MISSION_PASS } from "@/modules/learning/mission-rules";
import type { CompletionStats } from "@/server/actions/learning";
import type { LessonView } from "@/server/learning/queries";

type Props = {
  lesson: LessonView;
  completedLessonIds: string[];
  correct: number;
  answered: number;
  bestStreak: number;
  /** Exercícios errados na primeira resposta. Refazê-los não muda os acertos nem a nota da Missão. */
  missed: MissedAnswer[];
  minutes: number;
  stats: CompletionStats;
  mode: "live" | "preview";
};

/** Fim de aula: o que você aprendeu, o passaporte da unidade e o que vem a seguir. */
export function LessonComplete({ lesson, completedLessonIds, correct, answered, bestStreak, missed, minutes, stats, mode }: Props) {
  const tx = useContentText();
  const { t, format } = useI18n();
  const [retrying, setRetrying] = useState(false);
  const done = new Set(completedLessonIds);
  const learned = lesson.learnedItemIds.map((id) => lesson.items[id]).filter(Boolean).slice(0, 12);
  const stamped = lesson.passport.filter((p) => done.has(p.lessonId)).length;
  const mission = stats.mission;
  // "Agora você consegue" pede evidência: a Missão aprovada ou, na aula, a mesma nota mínima.
  const proven = mission ? mission.passed : answered > 0 && correct / answered >= MISSION_PASS;
  const base = mode === "preview" ? "/design/lesson" : "/learn";

  return (
    <div data-lang-theme={lesson.language} className="flex min-h-full flex-1 flex-col">
      <header className={retrying ? "sr-only" : "bg-accent text-on-accent"}>
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-2 px-5 py-8">
          <h1 className="text-h1 font-bold">{mission ? (mission.passed ? t.lesson.mission.passed : mission.stamped ? t.lesson.completeTitle : t.lesson.mission.notYet) : t.lesson.completeTitle}</h1>
          <p className="max-w-prose">
            <MixedText text={format(proven ? t.study.youCanNow : t.study.youPracticed, { canDo: lesson.canDo })} lang={lesson.language} />
          </p>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-5 py-8">
        {mission && !retrying ? (
          <section aria-labelledby="mission" className="flex flex-col gap-4">
            <h2 id="mission" className="text-h2 font-bold">{t.lesson.mission.scores}</h2>
            <ul className="flex flex-col gap-3">
              {COMPETENCES.filter((c) => mission.scores[c] !== undefined || mission.notMeasured.includes(c)).map((c) => {
                const score = mission.scores[c];
                const pct = score === undefined ? 0 : Math.round(score * 100);
                const ok = score !== undefined && score >= MISSION_PASS;
                return (
                  <li key={c} className="flex flex-col gap-1">
                    <div className="flex justify-between text-small">
                      <span>{t.dashboard.competence[c]}</span>
                      <span className={ok ? "font-semibold text-success" : "text-ink-muted"}>
                        {score === undefined ? t.dashboard.notMeasured : `${ok ? "✓ " : ""}${pct}%`}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-grid" aria-hidden>
                      <div className={`h-full ${ok ? "bg-success" : "bg-review"}`} style={{ width: `${pct}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="max-w-prose text-small text-ink-muted">{mission.passed ? t.lesson.mission.passedNote : mission.stamped ? t.lesson.mission.keptNote : t.lesson.mission.notYetNote}</p>
          </section>
        ) : null}
        <MissedReview missed={missed} lang={lesson.language} mode={mode} onRetrying={setRetrying} />

        {retrying ? null : (
          <>
        {learned.length > 0 ? (
          <section aria-labelledby="learned" className="flex flex-col gap-3">
            <h2 id="learned" className="text-small text-ink-muted">
              {t.lesson.learned}
            </h2>
            <ul className="flex flex-wrap gap-2" lang={lesson.language}>
              {learned.map((item, i) => (
                <li
                  key={item.id}
                  className="paper-card animate-settle rounded-[6px] px-3 py-1.5 text-2xl"
                  style={{ animationDelay: `${i * 70}ms` }}
                  title={tx(item.meaning)}
                >
                  {item.text}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <dl className="grid grid-cols-3 divide-x divide-grid border-y border-grid text-center">
          <div className="flex flex-col-reverse px-2 py-3">
            <dt className="text-small text-ink-muted">{t.lesson.correctLabel}</dt>
            <dd className="text-h2 font-bold">
              {correct}/{answered}
            </dd>
          </div>
          <div className="flex flex-col-reverse px-2 py-3">
            <dt className="text-small text-ink-muted">{t.lesson.bestStreak}</dt>
            <dd className="text-h2 font-bold">{bestStreak}</dd>
          </div>
          <div className="flex flex-col-reverse px-2 py-3">
            <dt className="text-small text-ink-muted">{t.lesson.studyTime}</dt>
            <dd className="text-h2 font-bold">{minutes === 0 && answered > 0 ? t.lesson.underMinute : format(t.lesson.minutes, { minutes })}</dd>
          </div>
        </dl>

        <section aria-labelledby="passport" className="-mx-2 flex flex-col gap-3 overflow-x-clip px-2">
          <div className="flex justify-between text-small text-ink-muted">
            <h2 id="passport">{format(t.dashboard.passport, { unit: lesson.unitTitle })}</h2>
            <span>
              {stamped}/{lesson.passport.length}
            </span>
          </div>
          <ol className="grid grid-cols-4 gap-3 sm:grid-cols-8" lang={lesson.language}>
            {lesson.passport.map((p) => {
              const has = done.has(p.lessonId);
              const isNew = p.lessonId === lesson.id;
              const shape = p.isMission ? "rounded-[8px] ring-2 ring-offset-2 ring-offset-paper ring-current/40" : lesson.language === "ja" ? "rounded-full" : "rounded-[6px]";
              return (
                <li
                  key={p.lessonId}
                  title={p.title}
                  className={`grid aspect-square place-items-center text-2xl ${shape} ${
                    has ? `border-[3px] border-stamp text-stamp ${isNew ? "animate-stamp" : "-rotate-6"}` : "border-[1.5px] border-dashed border-grid text-grid"
                  }`}
                >
                  <span aria-hidden>{p.glyph}</span>
                  <span className="sr-only">
                    {p.title}: {has ? t.lesson.passportStamped : t.lesson.passportNotYet}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>

        <p className="text-small text-ink-muted">
          {stats.dueByTomorrow > 0 ? `${stats.dueByTomorrow === 1 ? t.lesson.reviewTomorrowOne : format(t.lesson.reviewTomorrowMany, { count: stats.dueByTomorrow })} ` : ""}
          {stats.dayStreak === 1 ? t.lesson.dayStreakOne : format(t.lesson.dayStreakMany, { count: stats.dayStreak })}
        </p>

        <div className="flex flex-wrap gap-3">
          {lesson.nextLessonId ? (
            <Link href={`${base}/${lesson.nextLessonId}`} className="min-h-11 rounded-[var(--radius-control)] bg-accent px-6 py-3 font-semibold text-on-accent">
              {t.lesson.nextLesson}
            </Link>
          ) : null}
          {mission && !mission.passed ? (
            <Link href="/review?mode=practice" className="min-h-11 rounded-[var(--radius-control)] border border-grid px-6 py-3 font-semibold">
              {t.dashboard.practiceNow}
            </Link>
          ) : null}
          <Link href={mode === "preview" ? "/design" : "/learn"} className="min-h-11 rounded-[var(--radius-control)] border border-grid px-6 py-3 font-semibold">
            {t.path.backToPath}
          </Link>
        </div>
          </>
        )}
      </main>
    </div>
  );
}
