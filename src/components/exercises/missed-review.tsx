"use client";

import { Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useContentText, useI18n } from "@/components/i18n/i18n-provider";
import { AudioButton } from "@/components/learning/audio-button";
import { MixedText } from "@/components/learning/mixed-text";
import { Button } from "@/components/ui/button";
import type { AnswerLine } from "@/modules/exercises/answer-text";
import { AnswerComparison } from "./comparison";
import { ExerciseRunner, type MissedAnswer } from "./exercise-runner";

type Props = {
  missed: MissedAnswer[];
  lang: "ja" | "ko";
  mode?: "live" | "preview";
  /** Avisa quando o aluno começa e termina de refazer, para a tela esconder o resto. */
  onRetrying?: (active: boolean) => void;
};

function Lines({ lines }: { lines: AnswerLine[] }) {
  return lines.map((line, i) => (
    <span key={i} lang={line.lang} className="block text-h2 break-keep [overflow-wrap:anywhere]">
      {line.text}
    </span>
  ));
}

/**
 * O que você errou: a resposta certa, o porquê, o áudio e a chance de refazer ali mesmo.
 * Refazer grava a tentativa como segunda ou maior: não mexe na memória nem na nota da Missão.
 */
export function MissedReview({ missed, lang, mode = "live", onRetrying }: Props) {
  const { t, format } = useI18n();
  const tx = useContentText();
  const [solved, setSolved] = useState<string[]>([]);
  const [queue, setQueue] = useState<MissedAnswer[]>([]);
  const [position, setPosition] = useState(0);
  const [round, setRound] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const open = missed.filter((m) => !solved.includes(m.exercise.id));
  const current = queue[position];
  const active = Boolean(current);

  useEffect(() => {
    if (round === 0) return;
    window.scrollTo({ top: 0 });
    // Com um exercício aberto, o foco é do campo de resposta.
    if (!active) heading.current?.focus({ preventScroll: true });
  }, [round, active, position]);

  if (missed.length === 0) return null;

  const start = () => {
    setQueue(open);
    setPosition(0);
    setRound((r) => r + 1);
    onRetrying?.(true);
  };

  if (current) {
    const last = position + 1 >= queue.length;
    return (
      <section aria-labelledby="missed-retry" className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <p className="text-small text-ink-muted">{format(t.study.retryStep, { n: position + 1, total: queue.length })}</p>
          <h2 id="missed-retry" ref={heading} tabIndex={-1} className="text-h2 font-bold outline-none!">
            {tx(current.exercise.prompt)}
          </h2>
        </div>
        <ExerciseRunner
          key={`${round}-${current.exercise.id}`}
          exercise={current.exercise}
          showPrompt={false}
          mode={mode}
          initialAttempt={round + 1}
          autoPlay
          onDone={(r) => {
            if (r.correct) setSolved((list) => [...list, current.exercise.id]);
            setPosition((p) => p + 1);
            if (last) onRetrying?.(false);
          }}
        />
      </section>
    );
  }

  return (
    <section aria-labelledby="missed" className="flex flex-col gap-2">
      <h2 id="missed" ref={heading} tabIndex={-1} className="text-h2 font-bold outline-none!">
        {open.length === 0 ? t.study.missedSolved : t.study.missedTitle}
      </h2>
      <ol className="flex flex-col divide-y divide-grid border-y border-grid">
        {missed.map((m) => {
          const ok = solved.includes(m.exercise.id);
          return (
            <li key={m.exercise.id} className="flex flex-col gap-2 py-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 flex-col gap-1">
                  <p className="text-small text-ink-muted">{tx(m.exercise.prompt)}</p>
                  <Context exercise={m.exercise} />
                </div>
                {m.say ? <AudioButton text={m.say} lang={lang} compact showSlow /> : null}
              </div>
                {m.comparison && m.exercise.type !== "fill_blank" ? (
                  <AnswerComparison comparison={m.comparison} lang={lang} />
                ) : (
                  <dl className="grid grid-cols-[auto_1fr] items-baseline gap-x-4 gap-y-0.5">
                    {m.given.length > 0 ? (
                      <>
                        <dt className="text-small text-ink-muted">{t.study.chose}</dt>
                        <dd className="text-miss">
                          <Lines lines={m.given} />
                        </dd>
                      </>
                    ) : null}
                    <dt className="text-small text-ink-muted">{t.study.right}</dt>
                    <dd className="font-semibold text-success">
                      <Lines lines={m.right} />
                    </dd>
                  </dl>
                )}
              <p className="max-w-prose text-ink-muted">
                <MixedText text={m.explanation} lang={lang} />
              </p>
              {ok ? (
                <p className="inline-flex items-center gap-1 text-small font-semibold text-success">
                  <Check aria-hidden className="size-4" strokeWidth={2.5} />
                  {t.study.nowRight}
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>
      {open.length > 0 ? (
        <Button onClick={start} className="mt-2 self-start">
          {t.study.retryMissed}
        </Button>
      ) : null}
    </section>
  );
}

/** O que a pergunta mostrava, quando o enunciado sozinho não lembra ("Como se lê?"). */
function Context({ exercise }: { exercise: MissedAnswer["exercise"] }) {
  const tx = useContentText();
  const { lang } = exercise;
  switch (exercise.type) {
    case "character_recognition":
      return <p lang={lang} className="text-display">{exercise.payload.char}</p>;
    case "multiple_choice":
      return (
        <p className="text-lg">
          <MixedText text={exercise.payload.question} lang={lang} />
        </p>
      );
    case "fill_blank":
      return (
        <p lang={lang} className="text-h2 break-keep [overflow-wrap:anywhere]">
          {exercise.payload.before}＿{exercise.payload.after}
        </p>
      );
    case "contextual_translation":
      return <p className="text-lg">“{tx(exercise.payload.source)}”</p>;
    case "sentence_production":
      return <p className="text-lg">{tx(exercise.payload.task)}</p>;
    case "register_choice":
      return <p className="text-lg">{tx(exercise.payload.situation)}</p>;
    case "word_order":
      return <p className="text-lg">{tx(exercise.payload.translation)}</p>;
    case "error_identification":
      return <p lang={lang} className="text-h2">{exercise.payload.segments.join(lang === "ja" ? "" : " ")}</p>;
    case "roleplay":
      return <p className="text-lg">{tx(exercise.payload.scenario)}</p>;
    case "conjugation":
      return (
        <p className="text-lg">
          <span lang={lang}>{exercise.payload.base}</span> {tx(exercise.payload.form)}
        </p>
      );
    default:
      return null;
  }
}
