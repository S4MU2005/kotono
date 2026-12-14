"use client";

import { useContentText, useI18n } from "@/components/i18n/i18n-provider";
import { useEffect, useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Stamp } from "@/components/learning/stamp";
import { useSound } from "@/components/learning/use-sound";
import { useAudio } from "@/components/learning/use-audio";
import type { PublicExercise } from "@/modules/exercises/public";
import type { Evaluation } from "@/modules/exercises/evaluate";
import { previewAttempt, submitAttempt, submitSelfCheck } from "@/server/actions/learning";
import { ChoiceExercise } from "./choice";
import { ErrorIdentificationExercise } from "./error-identification";
import { MatchPairsExercise } from "./match-pairs";
import { RoleplayExercise } from "./roleplay";
import { TextExercise } from "./text-answer";
import { isAnswerComplete, type ExerciseAnswer, type ExerciseViewProps } from "./types";
import { WordOrderExercise } from "./word-order";

function ExerciseView(props: ExerciseViewProps) {
  const { exercise } = props;
  switch (exercise.type) {
    case "multiple_choice":
    case "audio_to_text":
    case "character_recognition":
    case "register_choice":
      return <ChoiceExercise {...(props as ExerciseViewProps<typeof exercise.type>)} />;
    case "fill_blank":
    case "dictation":
    case "contextual_translation":
    case "sentence_production":
    case "conjugation":
      return <TextExercise {...(props as ExerciseViewProps<typeof exercise.type>)} />;
    case "word_order":
      return <WordOrderExercise {...(props as ExerciseViewProps<"word_order">)} />;
    case "match_pairs":
      return <MatchPairsExercise {...(props as ExerciseViewProps<"match_pairs">)} />;
    case "error_identification":
      return <ErrorIdentificationExercise {...(props as ExerciseViewProps<"error_identification">)} />;
    case "roleplay":
      return <RoleplayExercise {...(props as ExerciseViewProps<"roleplay">)} />;
  }
}

export type ExerciseResult = { correct: boolean; firstTry: boolean; skipped?: boolean };

type Props = {
  exercise: PublicExercise;
  onDone: (result: ExerciseResult) => void;
  /** Acertos seguidos na primeira tentativa, antes deste exercício. */
  streak?: number;
  /** O enunciado já aparece no cabeçalho da aula. */
  showPrompt?: boolean;
  /** "preview": corrige sem salvar (só em desenvolvimento). */
  mode?: "live" | "preview";
};

export function ExerciseRunner({ exercise, onDone, streak = 0, showPrompt = true, mode = "live" }: Props) {
  const tx = useContentText();
  const { t, format } = useI18n();
  const [answer, setAnswer] = useState<ExerciseAnswer | null>(null);
  const [attemptNumber, setAttemptNumber] = useState(1);
  const [sure, setSure] = useState(false);
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selfChecked, setSelfChecked] = useState(false);
  const [pending, startTransition] = useTransition();
  const startedAt = useRef<number>(0);
  const [round, setRound] = useState(0);
  const { play } = useSound();
  const { canPlay: hasVoice } = useAudio(exercise.lang);

  useEffect(() => {
    startedAt.current = performance.now();
  }, []);

  const canVerify = !pending && !evaluation && isAnswerComplete(exercise, answer);
  const needsAudio = exercise.type === "audio_to_text" || exercise.type === "dictation";
  const awaitingSelfCheck = Boolean(evaluation?.needsSelfCheck && !selfChecked);
  const firstTryCorrect = Boolean(evaluation?.correct && attemptNumber === 1 && !evaluation.needsSelfCheck);
  const shownStreak = firstTryCorrect ? streak + 1 : 0;

  const verify = () => {
    if (!canVerify || !answer) return;
    setError(null);
    const timeMs = Math.round(performance.now() - startedAt.current);
    startTransition(async () => {
      const send = mode === "preview" ? previewAttempt : submitAttempt;
      const res = await send({
        exerciseId: exercise.id,
        answer,
        timeMs,
        hintsUsed: 0,
        attemptNumber,
        confidence: sure ? "sure" : undefined,
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setEvaluation(res.data);
      if (res.data.correct) play("stamp");
      else if (!res.data.needsSelfCheck) play("miss");
    });
  };

  const retry = () => {
    setAnswer(null);
    setEvaluation(null);
    setSure(false);
    setAttemptNumber((n) => n + 1);
    setRound((r) => r + 1);
    startedAt.current = performance.now();
  };

  const selfCheck = (matches: boolean) => {
    startTransition(async () => {
      const res = mode === "preview" ? { ok: true as const, data: null } : await submitSelfCheck({ exerciseId: exercise.id, matches });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setSelfChecked(true);
      setEvaluation((ev) => (ev ? { ...ev, correct: matches, verdict: matches ? t.exercise.selfRight : t.exercise.notYet } : ev));
      play(matches ? "stamp" : "miss");
    });
  };

  const tone = awaitingSelfCheck ? "text-review" : evaluation?.correct ? "text-success" : "text-miss";

  return (
    <section className="flex flex-col gap-6" aria-labelledby={`prompt-${exercise.id}`}>
      <h2 id={`prompt-${exercise.id}`} className={showPrompt ? "text-h2" : "sr-only"}>
        {tx(exercise.prompt)}
      </h2>

      <div className="relative">
        <ExerciseView key={round} exercise={exercise} answer={answer} onAnswer={setAnswer} onSubmit={verify} disabled={pending || Boolean(evaluation)} />
        {evaluation?.correct ? <Stamp lang={exercise.lang} className="absolute -top-2 right-1" /> : null}
      </div>

      {!evaluation ? (
        <div className="flex flex-wrap items-center gap-4">
          <Button onClick={verify} disabled={!canVerify} className="min-w-40">
            {pending ? t.exercise.verifying : t.exercise.verify}
          </Button>
          <label className="flex items-center gap-2 text-small text-ink-muted">
            <input type="checkbox" checked={sure} onChange={(e) => setSure(e.target.checked)} className="size-4 accent-[var(--ai)]" />
            {t.exercise.sure}
          </label>
          {needsAudio && !hasVoice ? (
            <Button variant="ghost" onClick={() => onDone({ correct: false, firstTry: false, skipped: true })}>
              {t.exercise.skipNoAudio}
            </Button>
          ) : null}
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="text-stamp">
          {error}
        </p>
      ) : null}

      <div aria-live="polite" className="sticky bottom-3 z-10">
        {evaluation ? (
          <div className="animate-sheet paper-card flex flex-col gap-3 rounded-[var(--radius-panel)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className={`text-lg font-semibold ${tone}`}>
                {evaluation.correct ? t.exercise.great : evaluation.verdict}
              </p>
              {shownStreak >= 2 ? (
                <span className="inline-flex items-center gap-1 text-small font-semibold text-stamp">
                  {Array.from({ length: Math.min(shownStreak, 5) }, (_, i) => (
                    <i key={i} aria-hidden className="inline-block size-3 rounded-full border-2 border-stamp" />
                  ))}
                  {format(t.exercise.inARow, { count: shownStreak })}
                </span>
              ) : null}
            </div>
            {evaluation.correctAnswer && (!evaluation.correct || evaluation.note) ? (
              <p>
                {awaitingSelfCheck ? t.exercise.modelAnswer : t.exercise.answer}
                <span lang={exercise.lang} className="text-target-lg">
                  {evaluation.correctAnswer}
                </span>
              </p>
            ) : null}
            {evaluation.note ? <p className="text-review">{evaluation.note}</p> : null}
            <p className="text-ink-muted">{evaluation.explanation}</p>

            {awaitingSelfCheck ? (
              <div className="flex flex-wrap gap-3">
                <Button onClick={() => selfCheck(true)} disabled={pending}>
                  {t.exercise.sameMeaning}
                </Button>
                <Button variant="secondary" onClick={() => selfCheck(false)} disabled={pending}>
                  {t.exercise.gotItWrong}
                </Button>
              </div>
            ) : (
              <div className="flex flex-wrap gap-3">
                <Button onClick={() => onDone({ correct: evaluation.correct, firstTry: firstTryCorrect })} autoFocus className="min-w-40">
                  {t.common.continue}
                </Button>
                {!evaluation.correct ? (
                  <Button variant="ghost" onClick={retry}>
                    {t.exercise.retry}
                  </Button>
                ) : null}
              </div>
            )}
          </div>
        ) : null}
      </div>
    </section>
  );
}
