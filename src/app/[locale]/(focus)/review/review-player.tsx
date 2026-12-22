"use client";

import { useState } from "react";
import { ExerciseRunner, type ExerciseResult } from "@/components/exercises/exercise-runner";
import { MissedReview } from "@/components/exercises/missed-review";
import { useContentText, useI18n } from "@/components/i18n/i18n-provider";
import { VoiceNotice } from "@/components/learning/audio-button";
import { KeyHint } from "@/components/learning/key-hint";
import { MixedText } from "@/components/learning/mixed-text";
import { StudyHeader } from "@/components/learning/study-header";
import { useSound } from "@/components/learning/use-sound";
import { useEnterKey } from "@/components/learning/use-study-keys";
import { LocalLink as Link } from "@/components/nav/local-link";
import { Button } from "@/components/ui/button";
import type { ReviewSessionData } from "@/server/learning/dashboard";
import { NothingDue, type NextSteps } from "./nothing-due";

type Props = {
  session: ReviewSessionData;
  /** O que oferecer quando não há exercícios na sessão. */
  next: NextSteps;
  /** Quantas sessões seguidas o aluno já fez: "Continuar revisando" abre a próxima. */
  round?: number;
  /** "preview": nada é salvo (página de desenvolvimento). */
  mode?: "live" | "preview";
};

const PRIMARY = "inline-flex min-h-11 items-center rounded-[var(--radius-control)] bg-accent px-6 font-semibold text-on-accent hover:opacity-90";
const SECONDARY = "inline-flex min-h-11 items-center rounded-[var(--radius-control)] border border-grid bg-sheet px-6 font-semibold hover:border-ai";

export function ReviewPlayer({ session, next, round = 0, mode = "live" }: Props) {
  const tx = useContentText();
  const { t, format } = useI18n();
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<ExerciseResult[]>([]);
  const [streak, setStreak] = useState(0);
  const [retrying, setRetrying] = useState(false);
  const { play } = useSound();
  const total = session.exercises.length;
  const done = index >= total;
  const [readIntros, setReadIntros] = useState<string[]>([]);
  const currentId = done ? null : session.exercises[index].id;
  const intro = currentId && !readIntros.includes(currentId) ? session.intros[currentId] : undefined;
  const practice = session.mode === "practice";
  const title = practice ? t.review.weakTitle : t.review.title;
  const missed = results.flatMap((r) => (r.missed ? [r.missed] : []));

  const onDone = (r: ExerciseResult) => {
    if (!r.skipped) {
      setResults((list) => [...list, r]);
      setStreak((s) => (r.firstTry ? s + 1 : 0));
    }
    if (index + 1 >= total) play("complete");
    setIndex((i) => i + 1);
    window.scrollTo({ top: 0 });
  };

  const readIntro = () => {
    if (currentId) setReadIntros((list) => [...list, currentId]);
  };
  useEnterKey(() => {
    if (!intro) return false;
    readIntro();
    return true;
  });

  const heading = done ? (total ? format(t.review.done, { title }) : practice ? t.study.noWeakPoints : t.review.nothing) : intro ? intro.label : tx(session.exercises[index].prompt);

  return (
    <div data-lang-theme={session.language} className="flex min-h-full flex-1 flex-col">
      <StudyHeader lang={session.language} exitHref="/dashboard" exitLabel={t.review.exit} progressLabel={t.review.progress} index={index} total={total} showRomanization={false} />

      <main className={`mx-auto flex w-full max-w-2xl flex-1 flex-col px-5 pb-8 ${done || intro ? "gap-6 pt-5" : "gap-4 pt-3"}`}>
        <div className={retrying ? "sr-only" : "flex flex-col gap-1"}>
          <h1 className={done ? "text-h1 font-bold" : "text-h2 font-bold"}>
            <MixedText text={heading} lang={session.language} />
          </h1>
          {index === 0 && total > 0 ? <p className="text-small text-ink-muted">{practice ? t.study.practiceNote : t.study.reviewNote}</p> : null}
        </div>
        {index === 0 && total > 0 ? <VoiceNotice lang={session.language} /> : null}

        {total === 0 ? (
          <NothingDue lang={session.language} nextDueAt={session.nextDueAt} practice={practice} dueTotal={session.dueTotal} next={next} />
        ) : done ? (
          <>
            {retrying ? null : (
              <div className="flex max-w-prose flex-col gap-2">
                <p className="text-lg">{format(t.review.result, { correct: results.filter((r) => r.correct).length, total: results.length })}</p>
                <p className="text-ink-muted">{t.review.explain}</p>
              </div>
            )}
            <MissedReview missed={missed} lang={session.language} mode={mode} onRetrying={setRetrying} />
            {retrying ? null : (
              <div className="flex flex-wrap gap-3">
                {!practice && session.dueTotal > total ? (
                  <Link href={`/review?lang=${session.language}&round=${round + 1}`} className={PRIMARY}>
                    {t.review.keepGoing}
                  </Link>
                ) : null}
                <Link href="/dashboard" className={SECONDARY}>
                  {t.review.backToday}
                </Link>
              </div>
            )}
          </>
        ) : intro ? (
          <div className="flex flex-col gap-6">
            <p className="max-w-prose border-l-4 border-review pl-4 text-lg leading-relaxed">
              <MixedText text={tx(intro.contrast)} lang={session.language} />
            </p>
            <div className="flex items-center gap-4">
              <Button onClick={readIntro} className="min-w-40">
                {t.review.practiceThis}
              </Button>
              <KeyHint>Enter</KeyHint>
            </div>
          </div>
        ) : (
          <ExerciseRunner key={session.exercises[index].id} exercise={session.exercises[index]} streak={streak} showPrompt={false} mode={mode} autoPlay={index > 0} onDone={onDone} />
        )}
      </main>
    </div>
  );
}
