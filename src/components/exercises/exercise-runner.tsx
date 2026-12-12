"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import type { PublicExercise } from "@/modules/exercises/public";
import type { Evaluation } from "@/modules/exercises/evaluate";
import { previewAttempt, submitAttempt, submitSelfCheck } from "@/server/actions/learning";
import { ChoiceExercise } from "./choice";
import { ErrorIdentificationExercise } from "./error-identification";
import { MatchPairsExercise } from "./match-pairs";
import { RoleplayExercise } from "./roleplay";
import { TextExercise } from "./text-answer";
import { isAnswerComplete, type ExerciseAnswer, type ExerciseViewProps } from "./types";
import { useSpeech } from "@/components/learning/use-speech";
import { WordOrderExercise } from "./word-order";

function ExerciseView(props: ExerciseViewProps) {
  const { exercise } = props;
  switch (exercise.type) {
    case "multiple_choice":
    case "audio_to_text":
    case "character_recognition":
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

type Props = {
  exercise: PublicExercise;
  onDone: (result: { correct: boolean; skipped?: boolean }) => void;
  /** "preview": corrige sem salvar (só em desenvolvimento). */
  mode?: "live" | "preview";
};

export function ExerciseRunner({ exercise, onDone, mode = "live" }: Props) {
  const [answer, setAnswer] = useState<ExerciseAnswer | null>(null);
  const [attemptNumber, setAttemptNumber] = useState(1);
  const [sure, setSure] = useState(false);
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selfChecked, setSelfChecked] = useState(false);
  const [pending, startTransition] = useTransition();
  const startedAt = useRef<number>(0);
  const [round, setRound] = useState(0);

  useEffect(() => {
    startedAt.current = performance.now();
  }, []);

  const canVerify = !pending && !evaluation && isAnswerComplete(exercise, answer);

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
      if (res.ok) setEvaluation(res.data);
      else setError(res.error);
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
      if (res.ok) {
        setSelfChecked(true);
        setEvaluation((ev) => (ev ? { ...ev, correct: matches, verdict: matches ? "Certo, pela sua avaliação." : "Ainda não." } : ev));
      } else setError(res.error);
    });
  };

  const awaitingSelfCheck = Boolean(evaluation?.needsSelfCheck && !selfChecked);
  const { available: hasVoice } = useSpeech(exercise.lang);
  const needsAudio = exercise.type === "audio_to_text" || exercise.type === "dictation";

  return (
    <section className="flex flex-col gap-6" aria-labelledby={`prompt-${exercise.id}`}>
      <h2 id={`prompt-${exercise.id}`} className="text-h2">
        {exercise.prompt["pt-BR"]}
      </h2>
      <ExerciseView
        key={round}
        exercise={exercise}
        answer={answer}
        onAnswer={setAnswer}
        onSubmit={verify}
        disabled={pending || Boolean(evaluation)}
      />

      {!evaluation ? (
        <div className="flex flex-wrap items-center gap-4">
          <Button onClick={verify} disabled={!canVerify}>
            {pending ? "Verificando…" : "Verificar"}
          </Button>
          {needsAudio && !hasVoice ? (
            <Button variant="ghost" onClick={() => onDone({ correct: false, skipped: true })}>
              Pular (sem áudio)
            </Button>
          ) : null}
          <label className="flex items-center gap-2 text-small text-ink-muted">
            <input type="checkbox" checked={sure} onChange={(e) => setSure(e.target.checked)} className="size-4 accent-[var(--ai)]" />
            Tenho certeza
          </label>
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="text-shu">
          {error}
        </p>
      ) : null}

      <div aria-live="polite">
        {evaluation ? (
          <div
            className={`flex flex-col gap-3 rounded-[var(--radius-panel)] border-l-4 bg-sheet p-5 ${
              awaitingSelfCheck ? "border-yamabuki" : evaluation.correct ? "border-matcha" : "border-shu"
            }`}
          >
            <p className={`font-semibold ${awaitingSelfCheck ? "text-yamabuki" : evaluation.correct ? "text-matcha" : "text-shu"}`}>
              {evaluation.correct ? "✓ " : awaitingSelfCheck ? "" : "✗ "}
              {evaluation.verdict}
            </p>
            {evaluation.correctAnswer && (!evaluation.correct || evaluation.note) ? (
              <p>
                {awaitingSelfCheck ? "Resposta modelo: " : "Resposta: "}
                <span lang={exercise.lang} className="text-target-lg">{evaluation.correctAnswer}</span>
              </p>
            ) : null}
            {evaluation.note ? <p className="text-yamabuki">{evaluation.note}</p> : null}
            <p className="text-ink-muted">{evaluation.explanation}</p>

            {awaitingSelfCheck ? (
              <div className="flex flex-wrap gap-3">
                <Button onClick={() => selfCheck(true)} disabled={pending}>A minha quer dizer o mesmo</Button>
                <Button variant="secondary" onClick={() => selfCheck(false)} disabled={pending}>Não, errei</Button>
              </div>
            ) : (
              <div className="flex flex-wrap gap-3">
                <Button onClick={() => onDone({ correct: evaluation.correct })} autoFocus>Continuar</Button>
                {!evaluation.correct ? <Button variant="ghost" onClick={retry}>Tentar de novo</Button> : null}
              </div>
            )}
          </div>
        ) : null}
      </div>
    </section>
  );
}
