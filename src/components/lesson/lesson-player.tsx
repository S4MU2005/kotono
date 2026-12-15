"use client";

import { useContentText, useI18n } from "@/components/i18n/i18n-provider";
import { LocalLink as Link } from "@/components/nav/local-link";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { ExerciseRunner, type ExerciseResult } from "@/components/exercises/exercise-runner";
import { SoundToggle } from "@/components/learning/sound-toggle";
import { RomanizationToggle } from "@/components/learning/romanization-toggle";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { VoiceNotice } from "@/components/learning/audio-button";
import { useSound } from "@/components/learning/use-sound";
import { completeLesson, saveLessonProgress, startMission, type CompletionStats } from "@/server/actions/learning";
import type { LessonView } from "@/server/learning/queries";
import { CharacterIntro, Dialogue, Grammar, MissionBrief, Shadowing, VocabIntro } from "./blocks";
import { LessonComplete } from "./lesson-complete";

type Step = { blockIndex: number; exerciseId?: string };

const LANGUAGE_LABEL = { ja: "日本語", ko: "한국어" } as const;
const WATERMARK = { ja: "日", ko: "한" } as const;

export function LessonPlayer({
  lesson,
  startBlock,
  completedLessonIds = [],
  mode = "live",
}: {
  lesson: LessonView;
  startBlock: number;
  completedLessonIds?: string[];
  /** "preview": nada é salvo (página de desenvolvimento). */
  mode?: "live" | "preview";
}) {
  const tx = useContentText();
  const { t, format } = useI18n();
  const steps = useMemo<Step[]>(
    () =>
      lesson.blocks.flatMap((block, blockIndex) =>
        block.kind === "exercises" ? block.exerciseIds.map((exerciseId) => ({ blockIndex, exerciseId })) : [{ blockIndex }],
      ),
    [lesson.blocks],
  );
  const initial = Math.max(0, steps.findIndex((s) => s.blockIndex >= startBlock));
  const [index, setIndex] = useState(initial);
  const [results, setResults] = useState<ExerciseResult[]>([]);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [finished, setFinished] = useState<CompletionStats | null>(null);
  const [pending, startTransition] = useTransition();
  const startedAt = useRef(0);
  const [minutes, setMinutes] = useState(0);
  const { play } = useSound();

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const step = steps[index];
  const block = lesson.blocks[step.blockIndex];
  const isLast = index === steps.length - 1;
  const items = (ids: string[]) => ids.map((id) => lesson.items[id]).filter(Boolean);
  const exercise = block.kind === "exercises" && step.exerciseId ? lesson.exercises[step.exerciseId] : null;

  const finish = () => {
    setMinutes(Math.max(1, Math.round((Date.now() - startedAt.current) / 60_000)));
    if (mode === "preview") {
      play("complete");
      setFinished({ dayStreak: 1, dueByTomorrow: 0 });
      return;
    }
    startTransition(async () => {
      const res = await completeLesson({ lessonId: lesson.id });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      play("complete");
      setFinished(res.data);
    });
  };

  const advance = () => {
    const nextStep = steps[index + 1];
    setIndex(index + 1);
    window.scrollTo({ top: 0 });
    if (mode === "live" && nextStep.blockIndex !== step.blockIndex) {
      void saveLessonProgress({ lessonId: lesson.id, blockIndex: nextStep.blockIndex });
    }
  };

  const next = () => {
    if (isLast) return finish();
    if (block.kind !== "mission_brief" || mode !== "live") return advance();
    // A rodada precisa existir no servidor antes da primeira resposta.
    startTransition(async () => {
      const res = await startMission({ lessonId: lesson.id });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setError(null);
      advance();
    });
  };

  const onExerciseDone = (result: ExerciseResult) => {
    if (!result.skipped) {
      setResults((r) => [...r, result]);
      const s = result.firstTry ? streak + 1 : 0;
      setStreak(s);
      setBestStreak((b) => Math.max(b, s));
    }
    next();
  };

  if (finished) {
    const answered = results.length;
    return (
      <LessonComplete
        lesson={lesson}
        completedLessonIds={finished.mission && !finished.mission.stamped ? completedLessonIds : [...new Set([...completedLessonIds, lesson.id])]}
        correct={results.filter((r) => r.correct).length}
        answered={answered}
        bestStreak={bestStreak}
        minutes={minutes}
        stats={finished}
        mode={mode}
      />
    );
  }

  const blockTitles: Record<string, string> = t.lesson.blocks;
  const heading = exercise
    ? tx(exercise.prompt)
    : block.kind === "grammar" || block.kind === "culture"
      ? tx(block.title)
      : block.kind === "dialogue" && block.title
        ? tx(block.title)
        : (blockTitles[block.kind] ?? lesson.title);

  return (
    <div data-lang-theme={lesson.language} className="flex min-h-full flex-1 flex-col">
      <header className="relative overflow-hidden bg-accent text-on-accent">
        <span aria-hidden lang={lesson.language} className="pointer-events-none absolute -top-10 right-2 text-[10rem] leading-none opacity-10">
          {WATERMARK[lesson.language]}
        </span>
        <div className="relative mx-auto flex w-full max-w-2xl flex-col gap-4 px-5 pt-5 pb-7">
          <div className="flex items-center gap-3 text-small">
            <Link href={mode === "preview" ? "/design" : "/learn"} className="min-h-11 content-center font-semibold underline-offset-4 hover:underline" aria-label={t.lesson.exit}>
              ✕
            </Link>
            <span className="font-semibold">kotono.</span>
            <div
              role="progressbar"
              aria-label={t.lesson.progress}
              aria-valuemin={0}
              aria-valuemax={steps.length}
              aria-valuenow={index}
              className="h-2 flex-1 overflow-hidden rounded-full bg-current/20"
            >
              <div
                className={`h-full transition-[width] duration-500 ${lesson.language === "ja" ? "bg-stamp" : "bg-ink"}`}
                style={{ width: `${(index / steps.length) * 100}%` }}
              />
            </div>
            <span>
              {index + 1}/{steps.length}
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-small opacity-85">
              <span lang={lesson.language}>{LANGUAGE_LABEL[lesson.language]}</span> · {lesson.title}
            </p>
            <h1 className="text-h2 font-bold">{heading}</h1>
            {index === 0 ? <p className="text-small opacity-90">{format(t.lesson.youWillBeAble, { canDo: lesson.canDo })}</p> : null}
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-5 py-8">
        {index === initial ? <VoiceNotice lang={lesson.language} /> : null}
        {index === initial && lesson.usesFallback ? (
          <p role="status" className="paper-card rounded-[var(--radius-panel)] border-l-4 border-review p-4 text-small">
            {t.lesson.fallbackNotice}
          </p>
        ) : null}
        {exercise ? (
          <ExerciseRunner key={step.exerciseId} exercise={exercise} streak={streak} showPrompt={false} mode={mode} onDone={onExerciseDone} />
        ) : (
          <>
            {block.kind === "character_intro" ? <CharacterIntro items={items(block.itemIds)} lang={lesson.language} /> : null}
            {block.kind === "vocab_intro" ? <VocabIntro items={items(block.itemIds)} lang={lesson.language} /> : null}
            {block.kind === "dialogue" ? <Dialogue lines={block.lines} lang={lesson.language} /> : null}
            {block.kind === "grammar" ? <Grammar block={block} lang={lesson.language} /> : null}
            {block.kind === "shadowing" ? <Shadowing lines={block.lines} lang={lesson.language} /> : null}
            {block.kind === "mission_brief" ? <MissionBrief scene={block.scene} goals={block.goals} /> : null}
            {block.kind === "culture" ? <p className="paper-card max-w-prose rounded-[var(--radius-panel)] p-5 leading-relaxed">{tx(block.text)}</p> : null}
            {block.kind === "summary" ? (
              <div className="flex flex-col gap-4">
                <p className="max-w-prose leading-relaxed">{tx(block.recap)}</p>
                {block.itemIds.length > 0 ? <VocabIntro items={items(block.itemIds)} lang={lesson.language} /> : null}
              </div>
            ) : null}
            <div className="flex flex-col gap-2">
              <Button onClick={next} disabled={pending} className="min-w-40 self-start">
                {isLast ? (pending ? t.common.saving : t.lesson.finish) : block.kind === "mission_brief" ? t.lesson.mission.start : t.common.continue}
              </Button>
              {error ? (
                <p role="alert" className="text-stamp">
                  {error}
                </p>
              ) : null}
            </div>
          </>
        )}
      </main>

      <footer className="mx-auto flex w-full max-w-2xl flex-wrap items-center justify-end gap-3 px-5 pb-4">
        <ThemeToggle />
        <RomanizationToggle />
        <SoundToggle />
      </footer>
    </div>
  );
}
