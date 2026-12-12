"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { ExerciseRunner } from "@/components/exercises/exercise-runner";
import { completeLesson, saveLessonProgress } from "@/server/actions/learning";
import type { LessonView } from "@/server/learning/queries";
import { CharacterIntro, Dialogue, Grammar, Shadowing, VocabIntro } from "./blocks";

type Step = { blockIndex: number; exerciseId?: string };

export function LessonPlayer({
  lesson,
  startBlock,
  mode = "live",
}: {
  lesson: LessonView;
  startBlock: number;
  /** "preview": nada é salvo (página de desenvolvimento). */
  mode?: "live" | "preview";
}) {
  const router = useRouter();
  // Cada exercício vira um passo; os demais blocos são um passo cada.
  const steps = useMemo<Step[]>(
    () =>
      lesson.blocks.flatMap((block, blockIndex) =>
        block.kind === "exercises" ? block.exerciseIds.map((exerciseId) => ({ blockIndex, exerciseId })) : [{ blockIndex }],
      ),
    [lesson.blocks],
  );
  const initial = Math.max(0, steps.findIndex((s) => s.blockIndex >= startBlock));
  const [index, setIndex] = useState(initial);
  const [results, setResults] = useState<boolean[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const step = steps[index];
  const block = lesson.blocks[step.blockIndex];
  const isLast = index === steps.length - 1;
  const items = (ids: string[]) => ids.map((id) => lesson.items[id]).filter(Boolean);

  const next = () => {
    if (isLast) {
      if (mode === "preview") {
        router.push("/design");
        return;
      }
      startTransition(async () => {
        const res = await completeLesson({ lessonId: lesson.id });
        if (res.ok) router.push(`/learn?done=${encodeURIComponent(lesson.id)}`);
        else setError(res.error);
      });
      return;
    }
    const nextStep = steps[index + 1];
    setIndex(index + 1);
    window.scrollTo({ top: 0 });
    if (mode === "live" && nextStep.blockIndex !== step.blockIndex) {
      void saveLessonProgress({ lessonId: lesson.id, blockIndex: nextStep.blockIndex });
    }
  };

  const correct = results.filter(Boolean).length;

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-5 py-8">
      <header className="flex flex-col gap-3">
        <div className="flex items-center gap-4">
          <Link href="/learn" className="text-small text-ai underline-offset-4 hover:underline">Sair</Link>
          <div
            role="progressbar"
            aria-label="Progresso da aula"
            aria-valuemin={0}
            aria-valuemax={steps.length}
            aria-valuenow={index}
            className="h-2 flex-1 overflow-hidden rounded-full bg-grid"
          >
            <div className="h-full bg-ai transition-[width]" style={{ width: `${(index / steps.length) * 100}%` }} />
          </div>
          <span className="text-small text-ink-muted">{index + 1}/{steps.length}</span>
        </div>
        {index === 0 ? (
          <div className="flex flex-col gap-1">
            <p className="text-small text-ink-muted">{lesson.unitTitle}</p>
            <h1 className="text-h1 font-semibold">{lesson.title}</h1>
            <p>Ao final você consegue: {lesson.canDo}</p>
          </div>
        ) : null}
      </header>

      <main className="flex flex-col gap-8">
        {block.kind === "exercises" && step.exerciseId ? (
          <ExerciseRunner
            key={step.exerciseId}
            exercise={lesson.exercises[step.exerciseId]}
            mode={mode}
            onDone={({ correct: ok, skipped }) => {
              if (!skipped) setResults((r) => [...r, ok]);
              next();
            }}
          />
        ) : (
          <>
            {block.kind === "character_intro" ? <CharacterIntro items={items(block.itemIds)} lang={lesson.language} /> : null}
            {block.kind === "vocab_intro" ? <VocabIntro items={items(block.itemIds)} lang={lesson.language} /> : null}
            {block.kind === "dialogue" ? <Dialogue lines={block.lines} lang={lesson.language} title={block.title?.["pt-BR"]} /> : null}
            {block.kind === "grammar" ? <Grammar block={block} lang={lesson.language} /> : null}
            {block.kind === "shadowing" ? <Shadowing lines={block.lines} lang={lesson.language} /> : null}
            {block.kind === "culture" ? (
              <div className="flex flex-col gap-3">
                <h2 className="text-h2">{block.title["pt-BR"]}</h2>
                <p className="max-w-prose leading-relaxed">{block.text["pt-BR"]}</p>
              </div>
            ) : null}
            {block.kind === "summary" ? (
              <div className="flex flex-col gap-4">
                <h2 className="text-h2">Resumo</h2>
                <p className="max-w-prose leading-relaxed">{block.recap["pt-BR"]}</p>
                {results.length > 0 ? (
                  <p className="text-ink-muted">Você acertou {correct} de {results.length} exercícios. Os que você errou voltam nas revisões.</p>
                ) : null}
                {block.itemIds.length > 0 ? <VocabIntro items={items(block.itemIds)} lang={lesson.language} /> : null}
              </div>
            ) : null}
            <div className="flex flex-col gap-2">
              <Button onClick={next} disabled={pending} className="self-start">
                {isLast ? (pending ? "Salvando…" : "Concluir aula") : "Continuar"}
              </Button>
              {error ? <p role="alert" className="text-stamp">{error}</p> : null}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
