"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { DAILY_MINUTES, GOALS, LEVELS, MOTIVATIONS } from "@/modules/onboarding/schema";
import type { PlacementQuestion } from "@/modules/onboarding/placement";
import { saveOnboarding } from "@/server/actions/onboarding";

type Lang = "ja" | "ko";
type Props = { placement: Record<Lang, PlacementQuestion[]> };

const STEPS = ["language", "goal", "motivations", "minutes", "level", "placement"] as const;
type StepName = (typeof STEPS)[number];

function Choice({ selected, onClick, children, lang }: { selected: boolean; onClick: () => void; children: React.ReactNode; lang?: string }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      lang={lang}
      className={`paper-card flex min-h-14 w-full items-center rounded-[var(--radius-control)] border-2 px-5 py-3 text-left text-lg ${
        selected ? "border-accent" : "border-transparent hover:border-grid"
      }`}
    >
      {children}
    </button>
  );
}

export function OnboardingFlow({ placement }: Props) {
  const [step, setStep] = useState<StepName>("language");
  const [language, setLanguage] = useState<Lang | null>(null);
  const [goal, setGoal] = useState<string | null>(null);
  const [motivations, setMotivations] = useState<string[]>([]);
  const [minutes, setMinutes] = useState<number>(15);
  const [level, setLevel] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [doingPlacement, setDoingPlacement] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const index = STEPS.indexOf(step);
  const showPlacement = level === "script" || level === "basic";
  const lastIndex = showPlacement ? STEPS.length - 1 : STEPS.length - 2;

  const submit = (withPlacement: boolean) => {
    if (!language) return;
    setError(null);
    startTransition(async () => {
      const res = await saveOnboarding(
        {
          language,
          goal,
          motivations,
          dailyMinutes: minutes,
          selfLevel: level,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
        withPlacement ? { language, answers } : null,
      );
      // Em caso de sucesso, a action redireciona para o painel.
      if (res && !res.ok) setError(res.error);
    });
  };

  const next = () => {
    if (index >= lastIndex) return submit(false);
    setStep(STEPS[index + 1]);
  };

  const questions = language ? placement[language] : [];
  const answeredAll = questions.every((q) => answers[q.itemId]);

  return (
    <div data-lang-theme={language ?? "ja"} className="flex min-h-full flex-1 flex-col">
      <header className="bg-accent text-on-accent">
        <div className="mx-auto flex w-full max-w-xl flex-col gap-3 px-5 py-6">
          <div className="flex items-center gap-3 text-small">
            <span className="font-semibold">kotono.</span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-current/20" role="progressbar" aria-label="Progresso" aria-valuemin={0} aria-valuemax={lastIndex + 1} aria-valuenow={index + 1}>
              <div className="h-full bg-stamp transition-[width]" style={{ width: `${((index + 1) / (lastIndex + 1)) * 100}%` }} />
            </div>
          </div>
          <h1 className="text-h2 font-bold">
            {step === "language" && "O que você quer aprender?"}
            {step === "goal" && "Para que você quer aprender?"}
            {step === "motivations" && "O que te atrai?"}
            {step === "minutes" && "Quanto tempo por dia?"}
            {step === "level" && "Você já estudou antes?"}
            {step === "placement" && (doingPlacement ? "Como se lê?" : "Quer pular as aulas de alfabeto?")}
          </h1>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-4 px-5 py-8">
        {step === "language" ? (
          <div role="radiogroup" aria-label="Idioma" className="flex flex-col gap-3">
            <Choice selected={language === "ja"} onClick={() => setLanguage("ja")}>
              <span lang="ja" className="mr-4 text-3xl">日本語</span> Japonês
            </Choice>
            <Choice selected={language === "ko"} onClick={() => setLanguage("ko")}>
              <span lang="ko" className="mr-4 text-3xl">한국어</span> Coreano
            </Choice>
            <p className="text-small text-ink-muted">Você pode começar o outro idioma depois.</p>
          </div>
        ) : null}

        {step === "goal" ? (
          <div role="radiogroup" aria-label="Objetivo" className="flex flex-col gap-3">
            {GOALS.map((g) => (
              <Choice key={g.id} selected={goal === g.id} onClick={() => setGoal(g.id)}>
                {g.label}
              </Choice>
            ))}
          </div>
        ) : null}

        {step === "motivations" ? (
          <div className="grid grid-cols-2 gap-3" role="group" aria-label="Motivações">
            {MOTIVATIONS.map((m) => {
              const on = motivations.includes(m.id);
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setMotivations((list) => (on ? list.filter((x) => x !== m.id) : [...list, m.id]))}
                  className={`paper-card min-h-14 rounded-[var(--radius-control)] border-2 px-4 py-3 text-left ${on ? "border-accent" : "border-transparent hover:border-grid"}`}
                >
                  {m.label}
                </button>
              );
            })}
            <p className="col-span-2 text-small text-ink-muted">Escolha quantas quiser. Usamos isso para os exemplos e as conversas.</p>
          </div>
        ) : null}

        {step === "minutes" ? (
          <div role="radiogroup" aria-label="Minutos por dia" className="flex flex-col gap-3">
            {DAILY_MINUTES.map((m) => (
              <Choice key={m} selected={minutes === m} onClick={() => setMinutes(m)}>
                {m} minutos por dia
                {m === 15 ? <span className="ml-auto text-small text-ink-muted">recomendado</span> : null}
              </Choice>
            ))}
            <p className="text-small text-ink-muted">Pouco todo dia rende mais que muito de vez em quando: as revisões cabem nesse tempo.</p>
          </div>
        ) : null}

        {step === "level" ? (
          <div role="radiogroup" aria-label="Nível" className="flex flex-col gap-3">
            {LEVELS.map((l) => (
              <Choice key={l.id} selected={level === l.id} onClick={() => setLevel(l.id)}>
                {l.label}
              </Choice>
            ))}
          </div>
        ) : null}

        {step === "placement" && !doingPlacement ? (
          <div className="flex flex-col gap-4">
            <p className="max-w-prose">
              Um teste rápido de 10 caracteres. Acertando 8 ou mais, as aulas de {language === "ja" ? "hiragana" : "Hangul"} da unidade 1 ficam
              marcadas como dominadas e você vai direto para as frases. É opcional.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button onClick={() => setDoingPlacement(true)}>Fazer o teste</Button>
              <Button variant="secondary" onClick={() => submit(false)} disabled={pending}>
                Começar do início
              </Button>
            </div>
          </div>
        ) : null}

        {step === "placement" && doingPlacement ? (
          <ol className="flex flex-col gap-5">
            {questions.map((q, i) => (
              <li key={q.itemId} className="paper-card flex flex-col gap-3 rounded-[var(--radius-panel)] p-4">
                <span className="text-small text-ink-muted">{i + 1} de {questions.length}</span>
                <span lang={language ?? undefined} className="text-5xl">{q.char}</span>
                <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label={`Leitura do caractere ${i + 1}`}>
                  {q.options.map((o) => (
                    <button
                      key={o}
                      type="button"
                      role="radio"
                      aria-checked={answers[q.itemId] === o}
                      onClick={() => setAnswers((a) => ({ ...a, [q.itemId]: o }))}
                      className={`min-h-11 rounded-[8px] border-2 bg-sheet text-lg ${answers[q.itemId] === o ? "border-accent" : "border-grid"}`}
                    >
                      {o}
                    </button>
                  ))}
                </div>
              </li>
            ))}
          </ol>
        ) : null}

        {error ? (
          <p role="alert" className="text-stamp">
            {error}
          </p>
        ) : null}

        <div className="mt-auto flex flex-wrap items-center gap-3 pt-4">
          {index > 0 && !doingPlacement ? (
            <Button variant="ghost" onClick={() => setStep(STEPS[index - 1])}>
              Voltar
            </Button>
          ) : null}
          {step !== "placement" ? (
            <>
              <Button onClick={next} disabled={(step === "language" && !language) || pending} className="min-w-40">
                {index >= lastIndex ? (pending ? "Salvando…" : "Começar a estudar") : "Continuar"}
              </Button>
              {step !== "language" ? (
                <Button variant="ghost" onClick={next} disabled={pending}>
                  Pular
                </Button>
              ) : null}
            </>
          ) : doingPlacement ? (
            <Button onClick={() => submit(true)} disabled={!answeredAll || pending} className="min-w-40">
              {pending ? "Salvando…" : "Ver resultado e começar"}
            </Button>
          ) : null}
        </div>
      </main>
    </div>
  );
}
