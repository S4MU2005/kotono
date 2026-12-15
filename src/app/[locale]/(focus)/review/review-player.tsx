"use client";

import { useContentText, useI18n } from "@/components/i18n/i18n-provider";
import { LocalLink as Link } from "@/components/nav/local-link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ExerciseRunner, type ExerciseResult } from "@/components/exercises/exercise-runner";
import { VoiceNotice } from "@/components/learning/audio-button";
import { SoundToggle } from "@/components/learning/sound-toggle";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { useSound } from "@/components/learning/use-sound";
import { When } from "@/components/dashboard/when";
import type { ReviewSessionData } from "@/server/learning/dashboard";

export function ReviewPlayer({ session }: { session: ReviewSessionData }) {
  const tx = useContentText();
  const { t, format } = useI18n();
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<ExerciseResult[]>([]);
  const [streak, setStreak] = useState(0);
  const { play } = useSound();
  const total = session.exercises.length;
  const done = index >= total;
  const [readIntros, setReadIntros] = useState<string[]>([]);
  const currentId = done ? null : session.exercises[index].id;
  const intro = currentId && !readIntros.includes(currentId) ? session.intros[currentId] : undefined;
  const title = session.mode === "practice" ? t.review.weakTitle : t.review.title;

  const onDone = (r: ExerciseResult) => {
    if (!r.skipped) {
      setResults((list) => [...list, r]);
      setStreak((s) => (r.firstTry ? s + 1 : 0));
    }
    if (index + 1 >= total) play("complete");
    setIndex((i) => i + 1);
    window.scrollTo({ top: 0 });
  };

  return (
    <div data-lang-theme={session.language} className="flex min-h-full flex-1 flex-col">
      <header className="relative overflow-hidden bg-accent text-on-accent">
        <span aria-hidden lang={session.language} className="pointer-events-none absolute -top-10 right-2 text-[10rem] leading-none opacity-10">
          {session.language === "ja" ? "復" : "복"}
        </span>
        <div className="relative mx-auto flex w-full max-w-2xl flex-col gap-4 px-5 pt-5 pb-7">
          <div className="flex items-center gap-3 text-small">
            <Link href="/dashboard" aria-label={t.review.exit} className="min-h-11 content-center font-semibold">✕</Link>
            <span className="font-semibold">kotono.</span>
            <div role="progressbar" aria-label={t.review.progress} aria-valuemin={0} aria-valuemax={total} aria-valuenow={Math.min(index, total)} className="h-2 flex-1 overflow-hidden rounded-full bg-current/20">
              <div className={`h-full transition-[width] ${session.language === "ja" ? "bg-stamp" : "bg-ink"}`} style={{ width: `${total ? (Math.min(index, total) / total) * 100 : 0}%` }} />
            </div>
            <span>{Math.min(index + 1, total)}/{total}</span>
          </div>
          <h1 className="text-h2 font-bold">{done ? (total ? format(t.review.done, { title }) : title) : intro ? intro.label : tx(session.exercises[index].prompt)}</h1>
          {!done ? <p className="text-small opacity-85">{session.mode === "practice" ? t.review.practiceSubtitle : format(t.review.subtitle, { title })}</p> : null}
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-5 py-8">
        {index === 0 && total > 0 ? <VoiceNotice lang={session.language} /> : null}
        {total === 0 ? (
          <div className="paper-card flex flex-col gap-3 rounded-[var(--radius-panel)] p-6">
            <p className="text-lg font-semibold">{t.review.nothing}</p>
            <p className="text-ink-muted">
              {session.nextDueAt ? <>{t.review.nextDue} <When iso={session.nextDueAt} />.</> : t.review.doALesson}
            </p>
            <Link href="/dashboard" className="self-start text-ai underline-offset-4 hover:underline">{t.review.backToday}</Link>
          </div>
        ) : done ? (
          <div className="flex flex-col gap-4">
            <p className="text-lg">
              {format(t.review.result, { correct: results.filter((r) => r.correct).length, total: results.length })}
            </p>
            <p className="text-ink-muted">{t.review.explain}</p>
            <div className="flex flex-wrap gap-3">
              {session.mode === "due" && session.dueTotal > total ? (
                <Link href="/review" className="min-h-11 rounded-[var(--radius-control)] bg-accent px-6 py-3 font-semibold text-on-accent">{t.review.keepGoing}</Link>
              ) : null}
              <Link href="/dashboard" className="min-h-11 rounded-[var(--radius-control)] border border-grid px-6 py-3 font-semibold">{t.review.backToday}</Link>
            </div>
          </div>
        ) : intro && currentId ? (
          <div className="flex flex-col gap-5">
            <p className="paper-card max-w-prose rounded-[var(--radius-panel)] p-5 text-lg leading-relaxed">{tx(intro.contrast)}</p>
            <Button onClick={() => setReadIntros((list) => [...list, currentId])} className="min-w-40 self-start">{t.review.practiceThis}</Button>
          </div>
        ) : (
          <ExerciseRunner key={session.exercises[index].id} exercise={session.exercises[index]} streak={streak} showPrompt={false} onDone={onDone} />
        )}
      </main>
      <footer className="mx-auto flex w-full max-w-2xl items-center justify-end gap-3 px-5 pb-4">
        <ThemeToggle />
        <SoundToggle />
      </footer>
    </div>
  );
}
