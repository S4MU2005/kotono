"use client";

import { useContentText, useI18n } from "@/components/i18n/i18n-provider";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { ExerciseRunner, type ExerciseResult } from "@/components/exercises/exercise-runner";
import { VoiceNotice } from "@/components/learning/audio-button";
import { KeyHint } from "@/components/learning/key-hint";
import { MixedText } from "@/components/learning/mixed-text";
import { StudyHeader } from "@/components/learning/study-header";
import { useEnterKey } from "@/components/learning/use-study-keys";
import { useSound } from "@/components/learning/use-sound";
import { completeLesson, saveLessonProgress, startMission, type CompletionStats } from "@/server/actions/learning";
import type { LessonView } from "@/server/learning/queries";
import { CharacterIntro, Dialogue, Grammar, MissionBrief, Shadowing, VocabIntro } from "./blocks";
import { LessonComplete } from "./lesson-complete";

type Step = { blockIndex: number; exerciseId?: string };

const LANGUAGE_LABEL = { ja: "日本語", ko: "한국어" } as const;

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

  const reading = !exercise && !finished;
  useEnterKey(() => {
    if (!reading || pending) return false;
    next();
    return true;
  });

  if (finished) {
    const answered = results.length;
    return (
      <LessonComplete
        lesson={lesson}
        completedLessonIds={finished.mission && !finished.mission.stamped ? completedLessonIds : [...new Set([...completedLessonIds, lesson.id])]}
        correct={results.filter((r) => r.correct).length}
        answered={answered}
        missed={results.flatMap((r) => (r.missed ? [r.missed] : []))}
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

  const opening = index === initial;
  const explain = (text: string) => <MixedText text={text} lang={lesson.language} />;

  return (
    <div data-lang-theme={lesson.language} className="flex min-h-full flex-1 flex-col">
      <StudyHeader
        lang={lesson.language}
        exitHref={mode === "preview" ? "/design" : "/learn"}
        exitLabel={t.lesson.exit}
        progressLabel={t.lesson.progress}
        index={index}
        total={steps.length}
      >
        {opening ? (
          <div className="flex flex-col gap-1">
            <p className="flex flex-wrap gap-x-3 text-small">
              <span lang={lesson.language}>{LANGUAGE_LABEL[lesson.language]}</span>
              <span>{explain(lesson.title)}</span>
            </p>
            <h1 className="text-h1 font-bold">{explain(heading)}</h1>
            <p className="max-w-prose">{explain(format(t.lesson.youWillBeAble, { canDo: lesson.canDo }))}</p>
          </div>
        ) : null}
      </StudyHeader>

      <main className={`mx-auto flex w-full max-w-2xl flex-1 flex-col px-5 pb-8 ${exercise ? "gap-4 pt-3" : "gap-7 pt-5"}`}>
        {opening ? null : <h1 className={exercise ? "text-h2 font-bold" : "text-h1 font-bold"}>{explain(heading)}</h1>}
        {opening ? <VoiceNotice lang={lesson.language} /> : null}
        {opening && lesson.usesFallback ? (
          <p role="status" className="border-l-4 border-review pl-4 text-small">
            {t.lesson.fallbackNotice}
          </p>
        ) : null}
        {exercise ? (
          <ExerciseRunner key={step.exerciseId} exercise={exercise} streak={streak} showPrompt={false} mode={mode} autoPlay={!opening} onDone={onExerciseDone} />
        ) : (
          <>
            {block.kind === "character_intro" ? <CharacterIntro key={index} items={items(block.itemIds)} lang={lesson.language} /> : null}
            {block.kind === "vocab_intro" ? <VocabIntro key={index} items={items(block.itemIds)} lang={lesson.language} /> : null}
            {block.kind === "dialogue" ? <Dialogue key={index} lines={block.lines} lang={lesson.language} /> : null}
            {block.kind === "grammar" ? <Grammar block={block} lang={lesson.language} /> : null}
            {block.kind === "shadowing" ? <Shadowing key={index} lines={block.lines} lang={lesson.language} /> : null}
            {block.kind === "mission_brief" ? <MissionBrief scene={block.scene} goals={block.goals} /> : null}
            {block.kind === "culture" ? <p className="max-w-prose text-lg leading-loose">{explain(tx(block.text))}</p> : null}
            {block.kind === "summary" ? (
              <div className="flex flex-col gap-5">
                <p className="max-w-prose text-lg leading-relaxed">{explain(tx(block.recap))}</p>
                {block.itemIds.length > 0 ? <VocabIntro key={index} items={items(block.itemIds)} lang={lesson.language} /> : null}
              </div>
            ) : null}
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-4">
                <Button onClick={next} disabled={pending} className="min-w-40">
                  {isLast ? (pending ? t.common.saving : t.lesson.finish) : block.kind === "mission_brief" ? t.lesson.mission.start : t.common.continue}
                </Button>
                <KeyHint>Enter</KeyHint>
              </div>
              {error ? (
                <p role="alert" className="text-stamp">
                  {error}
                </p>
              ) : null}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
