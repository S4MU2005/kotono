"use client";

import { useContentText, useI18n } from "@/components/i18n/i18n-provider";
import { useEffect, useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { AudioButton } from "@/components/learning/audio-button";
import { KeyHint } from "@/components/learning/key-hint";
import { MixedText } from "@/components/learning/mixed-text";
import { Stamp } from "@/components/learning/stamp";
import { useSound } from "@/components/learning/use-sound";
import { useAudio } from "@/components/learning/use-audio";
import { useEnterKey } from "@/components/learning/use-study-keys";
import { describeAnswer, type AnswerLine } from "@/modules/exercises/answer-text";
import { textLang } from "@/modules/exercises/text-lang";
import type { PublicExercise } from "@/modules/exercises/public";
import type { Comparison } from "@/modules/exercises/answer-diff";
import type { Evaluation } from "@/modules/exercises/evaluate";
import { previewAttempt, submitAttempt, submitSelfCheck } from "@/server/actions/learning";
import { ChoiceExercise } from "./choice";
import { AnswerComparison } from "./comparison";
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

/** O que foi errado na primeira resposta, para rever e refazer no fim. */
export type MissedAnswer = {
  exercise: PublicExercise;
  given: AnswerLine[];
  right: AnswerLine[];
  comparison?: Comparison;
  explanation: string;
  say?: string;
};

export type ExerciseResult = {
  correct: boolean;
  firstTry: boolean;
  skipped?: boolean;
  /** Presente quando a primeira resposta desta exibição estava errada, mesmo que o aluno tenha acertado depois. */
  missed?: MissedAnswer;
};

type Props = {
  exercise: PublicExercise;
  onDone: (result: ExerciseResult) => void;
  /** Acertos seguidos na primeira tentativa, antes deste exercício. */
  streak?: number;
  /** O enunciado já aparece no título da tela. */
  showPrompt?: boolean;
  /** "preview": corrige sem salvar (só em desenvolvimento). */
  mode?: "live" | "preview";
  /** Número da primeira tentativa. Ao refazer, 2 ou mais: a memória (FSRS) não é avaliada de novo. */
  initialAttempt?: number;
  /** Toca o áudio-pergunta ao abrir. Só quando o aluno já interagiu com a tela. */
  autoPlay?: boolean;
};

const MAX_ATTEMPT = 20;

function missedAnswer(exercise: PublicExercise, answer: ExerciseAnswer, ev: Evaluation): MissedAnswer {
  const right = ev.solution && exercise.type !== "error_identification" ? describeAnswer(exercise, ev.solution, answer) : [];
  return {
    exercise,
    given: describeAnswer(exercise, answer, ev.solution),
    right: right.length > 0 || !ev.correctAnswer ? right : [{ text: ev.correctAnswer, lang: textLang(ev.correctAnswer, exercise.lang) }],
    comparison: ev.comparison,
    explanation: ev.explanation,
    say: ev.say,
  };
}

export function ExerciseRunner({ exercise, onDone, streak = 0, showPrompt = true, mode = "live", initialAttempt = 1, autoPlay = false }: Props) {
  const tx = useContentText();
  const { t, format } = useI18n();
  const [answer, setAnswer] = useState<ExerciseAnswer | null>(null);
  const [attemptNumber, setAttemptNumber] = useState(Math.min(initialAttempt, MAX_ATTEMPT));
  const [sure, setSure] = useState(false);
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selfChecked, setSelfChecked] = useState(false);
  const [missed, setMissed] = useState<MissedAnswer | undefined>();
  const [pending, startTransition] = useTransition();
  const startedAt = useRef<number>(0);
  const [round, setRound] = useState(0);
  const section = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  const { play, enabled: soundOn } = useSound();
  const { play: playAudio, canPlay: hasVoice } = useAudio(exercise.lang);

  useEffect(() => {
    startedAt.current = performance.now();
  }, []);

  const question = exercise.type === "audio_to_text" || exercise.type === "dictation" ? exercise.payload : null;
  const autoPlayed = useRef(false);
  useEffect(() => {
    if (!autoPlay || !question || !hasVoice || !soundOn || autoPlayed.current) return;
    const timer = setTimeout(() => {
      autoPlayed.current = true;
      playAudio({ text: question.audioText, src: question.audioSrc });
    }, 300);
    return () => clearTimeout(timer);
  }, [autoPlay, question, hasVoice, soundOn, playAudio]);

  const graded = evaluation !== null;
  const canVerify = !pending && !graded && isAnswerComplete(exercise, answer);
  const isFirst = attemptNumber === initialAttempt;
  const awaitingSelfCheck = Boolean(evaluation?.needsSelfCheck && !selfChecked);
  const firstTryCorrect = Boolean(evaluation?.correct && attemptNumber === 1 && !evaluation.needsSelfCheck);
  const shownStreak = firstTryCorrect ? streak + 1 : 0;

  // A correção nunca esconde o trabalho: se o painel cobrir a resposta marcada, a página rola até as duas aparecerem.
  useEffect(() => {
    if (!graded) return;
    panel.current?.querySelector<HTMLElement>("[data-continue]")?.focus({ preventScroll: true });
    const marks = [...(section.current?.querySelectorAll("[data-mark]") ?? [])].filter((el) => !panel.current?.contains(el)).map((el) => (el.closest("button") ?? el).getBoundingClientRect());
    const box = panel.current?.getBoundingClientRect();
    if (!box) return;
    const gap = 12;
    const bottom = Math.max(...marks.map((m) => m.bottom), 0);
    const top = Math.min(...marks.map((m) => m.top), Infinity);
    const move = marks.length === 0 ? box.bottom + gap - window.innerHeight : Math.min(bottom + gap - box.top, top - gap);
    if (move > 0) window.scrollBy({ top: move, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    else if (top < gap) window.scrollBy({ top: top - gap });
  }, [graded]);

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
      if (isFirst && !res.data.correct && !res.data.needsSelfCheck) setMissed(missedAnswer(exercise, answer, res.data));
      if (res.data.correct) play("stamp");
      else if (!res.data.needsSelfCheck) play("miss");
    });
  };

  const retry = () => {
    setAnswer(null);
    setEvaluation(null);
    setSelfChecked(false);
    setSure(false);
    setAttemptNumber((n) => Math.min(n + 1, MAX_ATTEMPT));
    setRound((r) => r + 1);
    startedAt.current = performance.now();
  };

  const selfCheck = (matches: boolean) => {
    startTransition(async () => {
      const res = mode === "preview" ? { ok: true as const, data: null } : await submitSelfCheck({ exerciseId: exercise.id, matches, attemptNumber });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setSelfChecked(true);
      if (isFirst && !matches && answer && evaluation) setMissed(missedAnswer(exercise, answer, evaluation));
      setEvaluation((ev) => (ev ? { ...ev, correct: matches, verdict: matches ? t.exercise.selfRight : t.exercise.notYet } : ev));
      play(matches ? "stamp" : "miss");
    });
  };

  const done = () => {
    if (evaluation) onDone({ correct: evaluation.correct, firstTry: firstTryCorrect, missed });
  };

  useEnterKey(() => {
    if (!graded) {
      if (!canVerify) return false;
      verify();
      return true;
    }
    // Na autoavaliação quem decide é o aluno: o Enter não escolhe por ele.
    if (awaitingSelfCheck) return false;
    done();
    return true;
  });

  const tone = awaitingSelfCheck ? "text-review" : evaluation?.correct ? "text-success" : "text-miss";
  const hasOptions = exercise.type === "fill_blank" && Boolean(exercise.payload.options?.length);
  const comparison = hasOptions || (evaluation?.correct && !evaluation.needsSelfCheck) ? undefined : evaluation?.comparison;
  // As opções marcadas já mostram a certa; o painel só escreve a resposta quando ela não está na tela.
  const writesAnswer = evaluation?.correctAnswer && !comparison && (exercise.type === "error_identification" || Boolean(evaluation.note));

  return (
    <section ref={section} className={"flex flex-col " + (graded ? "gap-4" : "gap-6")} aria-labelledby={"prompt-" + exercise.id}>
      <h2 id={"prompt-" + exercise.id} className={showPrompt ? "text-h2" : "sr-only"}>
        {tx(exercise.prompt)}
      </h2>

      <ExerciseView key={round} exercise={exercise} answer={answer} onAnswer={setAnswer} onSubmit={verify} disabled={pending || graded} evaluation={evaluation} />

      {!graded ? (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Button onClick={verify} disabled={!canVerify} className="min-w-40">
            {pending ? t.exercise.verifying : t.exercise.verify}
          </Button>
          <KeyHint>Enter</KeyHint>
          <label className="flex min-h-11 items-center gap-2 text-small text-ink-muted">
            <input type="checkbox" checked={sure} onChange={(e) => setSure(e.target.checked)} className="size-4 accent-[var(--ai)]" />
            {t.exercise.sure}
          </label>
          {question && !hasVoice ? (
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
          <div
            ref={panel}
            className={
              "animate-sheet paper-card flex flex-col gap-3 rounded-[var(--radius-panel)] border border-grid p-4 sm:p-5 " +
              // Conversa de vários turnos ocupa a tela do celular: a explicação rola dentro do painel.
              (exercise.type === "roleplay" ? "max-h-[34dvh] sm:max-h-[58dvh]" : "max-h-[58dvh]")
            }
          >
            <div className="flex min-h-0 flex-col gap-2 overflow-y-auto">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className={"text-lg font-semibold " + tone}>{evaluation.correct && !evaluation.needsSelfCheck ? t.exercise.great : evaluation.verdict}</p>
                <span className="flex items-center gap-3">
                  {shownStreak >= 2 ? <span className="text-small font-semibold text-stamp">{format(t.exercise.inARow, { count: shownStreak })}</span> : null}
                  {evaluation.say ? <AudioButton text={evaluation.say} lang={exercise.lang} compact /> : null}
                </span>
              </div>
              {comparison ? (
                <AnswerComparison comparison={comparison} lang={exercise.lang} undecided={awaitingSelfCheck || evaluation.correct} />
              ) : null}
              {writesAnswer && evaluation.correctAnswer ? (
                <p>
                  {t.exercise.answer}
                  <span lang={textLang(evaluation.correctAnswer, exercise.lang)} className="text-h2">
                    {evaluation.correctAnswer}
                  </span>
                </p>
              ) : null}
              {evaluation.note ? (
                <p className="text-review">
                  <MixedText text={evaluation.note} lang={exercise.lang} />
                </p>
              ) : null}
              <p className="max-w-prose text-ink-muted">
                <MixedText text={evaluation.explanation} lang={exercise.lang} />
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {awaitingSelfCheck ? (
                <>
                  <Button onClick={() => selfCheck(true)} disabled={pending}>
                    {t.exercise.sameMeaning}
                  </Button>
                  <Button variant="secondary" onClick={() => selfCheck(false)} disabled={pending}>
                    {t.exercise.gotItWrong}
                  </Button>
                </>
              ) : (
                <>
                  <Button data-continue onClick={done} className="min-w-36">
                    {t.common.continue}
                  </Button>
                  <KeyHint>Enter</KeyHint>
                  {!evaluation.correct ? (
                    <Button variant="ghost" onClick={retry} className="px-3">
                      {t.exercise.retry}
                    </Button>
                  ) : null}
                </>
              )}
              {evaluation.correct ? <Stamp lang={exercise.lang} size={52} className="mr-1 ml-auto" /> : null}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
