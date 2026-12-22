"use client";

import { ChevronLeft, ChevronRight, Eye, EyeOff, Play, Snail, Square } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useContentText, useI18n } from "@/components/i18n/i18n-provider";
import { AudioButton } from "@/components/learning/audio-button";
import { CharacterStage } from "@/components/learning/character-stage";
import { MixedText } from "@/components/learning/mixed-text";
import { SpeakLine } from "@/components/learning/speak-line";
import { useAudio } from "@/components/learning/use-audio";
import { useRecognition } from "@/components/learning/use-recognition";
import { useRomanization } from "@/components/learning/use-romanization";
import { useSequence } from "@/components/learning/use-sequence";
import { Button } from "@/components/ui/button";
import type { LearningItem, LessonBlock, LocalizedText } from "@/modules/content/schema";
import { textLang } from "@/modules/exercises/text-lang";

type Lang = "ja" | "ko";

const TEXT_BUTTON = "inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] text-small text-ai underline-offset-4 hover:underline";
const ICON_BUTTON = "grid size-11 shrink-0 place-items-center rounded-[var(--radius-control)] border border-grid bg-sheet text-ai hover:border-ai disabled:opacity-30";

/**
 * Um caractere por vez, grande, com som, leitura e dica; embaixo, todos os da aula.
 * Com a romanização desligada, a leitura e a dica (que a entrega) ficam atrás de um toque.
 */
export function CharacterIntro({ items, lang }: { items: LearningItem[]; lang: Lang }) {
  const tx = useContentText();
  const { t } = useI18n();
  const { show, setShow } = useRomanization();
  const { play } = useAudio(lang);
  const [index, setIndex] = useState(0);
  const [peeked, setPeeked] = useState<string[]>([]);
  const strip = useRef<HTMLDivElement>(null);
  const item = items[index];
  if (!item) return null;
  const reading = item.romanization;
  const visible = show || !reading || peeked.includes(item.id);

  const go = (i: number, focus = false) => {
    const next = Math.max(0, Math.min(items.length - 1, i));
    if (next === index) return;
    setIndex(next);
    play({ text: items[next].text });
    if (focus) strip.current?.querySelectorAll<HTMLElement>("[role=tab]")[next]?.focus();
  };

  return (
    <div className="flex flex-col gap-6">
      <div id="character-panel" role="tabpanel" aria-label={item.text} className="grid items-center gap-6 sm:grid-cols-[15rem_1fr] sm:gap-8">
        <CharacterStage text={item.text} lang={lang} />
        <div className="flex flex-col items-center gap-3 text-center sm:min-h-52 sm:items-start sm:text-left">
          {visible ? (
            <>
              {reading ? <p className="text-display font-bold">{reading}</p> : null}
              {item.mnemonic ? (
                <p className="max-w-prose text-lg leading-relaxed">
                  <MixedText text={tx(item.mnemonic)} lang={lang} />
                </p>
              ) : null}
            </>
          ) : (
            <Button variant="secondary" onClick={() => setPeeked((p) => [...p, item.id])}>
              {t.study.showReading}
            </Button>
          )}
          <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-start">
            <AudioButton text={item.text} lang={lang} showSlow />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button type="button" aria-label={t.study.previousCharacter} disabled={index === 0} onClick={() => go(index - 1)} className={ICON_BUTTON}>
          <ChevronLeft aria-hidden className="size-5" />
        </button>
        <div
          ref={strip}
          role="tablist"
          aria-label={t.study.characters}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") go(index + 1, true);
            else if (e.key === "ArrowLeft") go(index - 1, true);
          }}
          className="flex flex-1 flex-wrap justify-center gap-1.5"
        >
          {items.map((it, i) => (
            <button
              key={it.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-controls="character-panel"
              tabIndex={i === index ? 0 : -1}
              onClick={() => go(i)}
              lang={lang}
              className={`grid h-12 min-w-11 place-items-center rounded-[6px] border-b-4 px-2 text-2xl ${i === index ? "border-accent bg-sheet" : "border-transparent hover:bg-sheet"}`}
            >
              {it.text}
            </button>
          ))}
        </div>
        <button type="button" aria-label={t.study.nextCharacter} disabled={index === items.length - 1} onClick={() => go(index + 1)} className={ICON_BUTTON}>
          <ChevronRight aria-hidden className="size-5" />
        </button>
      </div>

      <button type="button" onClick={() => { setPeeked([]); setShow(!show); }} className={`${TEXT_BUTTON} self-center`}>
        {show ? <EyeOff aria-hidden className="size-4" /> : <Eye aria-hidden className="size-4" />}
        {show ? t.study.hideReadings : t.study.showReadings}
      </button>
    </div>
  );
}

/** Lista de vocabulário de livro: palavra de um lado, sentido do outro, com a opção de cobrir o sentido para se testar. */
export function VocabIntro({ items, lang }: { items: LearningItem[]; lang: Lang }) {
  const { t } = useI18n();
  const tx = useContentText();
  const { show } = useRomanization();
  const [covered, setCovered] = useState(false);
  const [peeked, setPeeked] = useState<string[]>([]);
  return (
    <div className="flex flex-col">
      {items.length > 1 ? (
        <button type="button" onClick={() => { setPeeked([]); setCovered((c) => !c); }} aria-pressed={covered} className={`${TEXT_BUTTON} self-end`}>
          {covered ? <Eye aria-hidden className="size-4" /> : <EyeOff aria-hidden className="size-4" />}
          {covered ? t.study.uncoverMeanings : t.study.coverMeanings}
        </button>
      ) : null}
      <ul className="flex flex-col divide-y divide-grid border-y border-grid">
        {items.map((item) => (
          <li key={item.id} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 py-3 sm:grid-cols-[1fr_1fr_auto]">
            <div className="flex min-w-0 flex-col">
              <span lang={textLang(item.text, lang) ?? lang} className="text-target-lg leading-snug">{item.text}</span>
              <span className="flex flex-wrap gap-x-3 text-small text-ink-muted">
                {item.reading && item.reading !== item.text ? <span lang={lang}>{item.reading}</span> : null}
                {show && item.romanization ? <span>{item.romanization}</span> : null}
              </span>
            </div>
            <div className="row-start-2 flex min-w-0 flex-col items-start sm:row-start-auto">
              {covered && !peeked.includes(item.id) ? (
                <button type="button" onClick={() => setPeeked((p) => [...p, item.id])} className="min-h-11 w-full rounded-[6px] border border-dashed border-grid px-3 text-left text-small text-ink-muted hover:border-ai">
                  {t.study.peekMeaning}
                </button>
              ) : (
                <>
                  <span>{tx(item.meaning)}</span>
                  {item.register ? <span className="text-small text-ink-muted">{t.lesson.register[item.register]}</span> : null}
                </>
              )}
            </div>
            <AudioButton text={item.reading ?? item.text} lang={lang} compact />
          </li>
        ))}
      </ul>
    </div>
  );
}

type Line = { speaker: string; text: string; romanization?: string; translation: { "pt-BR": string }; speechAccept?: string[] };

/** 0: só o som · 1: o texto · 2: o texto e a tradução. */
type Level = 0 | 1 | 2;

/**
 * Diálogo para ouvir primeiro: toca fala por fala, e o aluno revela o texto e depois a tradução.
 * Sem voz no navegador, o texto aparece direto e só a tradução fica atrás de um toque.
 * `startRevealed` mostra o texto desde o início (ex.: anotações, onde se consulta em vez de treinar).
 */
export function Dialogue({ lines, lang, title, startRevealed = false }: { lines: Line[]; lang: Lang; title?: string; startRevealed?: boolean }) {
  const { t } = useI18n();
  const tx = useContentText();
  const { show: showRoman } = useRomanization();
  const texts = useMemo(() => lines.map((l) => l.text), [lines]);
  const { playing, mode, start, stop, canPlay } = useSequence(texts, lang);
  const [base, setBase] = useState<Level | null>(null);
  const [own, setOwn] = useState<Record<number, Level>>({});

  // A voz pode carregar depois da tela: enquanto o aluno não escolhe, o começo acompanha o que dá para ouvir.
  const initial: Level = canPlay && !startRevealed ? 0 : 1;
  const level = (i: number) => own[i] ?? base ?? initial;
  const lowest = Math.min(...lines.map((_, i) => level(i))) as Level;
  const setAll = (next: Level) => {
    setBase(next);
    setOwn({});
  };
  const playingAll = playing !== null && mode === "all";

  return (
    <div className="flex flex-col gap-4">
      {title ? <h3 className="text-h2">{title}</h3> : null}
      {canPlay ? (
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={() => (playingAll ? stop() : void start(0, lines.length - 1))} variant="secondary" className="gap-2">
            {playingAll ? <Square aria-hidden className="size-4 fill-current" /> : <Play aria-hidden className="size-4 fill-current" />}
            {playingAll ? t.study.stopDialogue : t.study.playDialogue}
          </Button>
          <Button onClick={() => void start(0, lines.length - 1, 0.75)} variant="ghost" className="gap-2 px-3">
            <Snail aria-hidden className="size-5" />
            {t.exercise.slow}
          </Button>
          {lowest === 0 ? <p className="basis-full text-small text-ink-muted">{t.study.listenFirst}</p> : null}
        </div>
      ) : null}

      <ol className="flex flex-col divide-y divide-grid border-y border-grid">
        {lines.map((line, i) => {
          const now = playing === i;
          const at = level(i);
          return (
            <li
              key={i}
              aria-current={now ? "true" : undefined}
              className={`grid grid-cols-[1fr_auto] items-start gap-x-3 border-l-4 py-3 pl-3 transition-colors sm:grid-cols-[4.5rem_1fr_auto] ${now ? "border-l-accent bg-sheet" : "border-l-transparent"}`}
            >
              <span lang={textLang(line.speaker, lang)} className="col-span-2 text-small text-ink-muted sm:col-span-1 sm:pt-2.5">
                {line.speaker}
              </span>
              <div className="flex min-w-0 flex-col items-start">
                {at === 0 ? (
                  <button type="button" onClick={() => setOwn((o) => ({ ...o, [i]: 1 }))} className="min-h-11 w-full rounded-[6px] border border-dashed border-grid px-3 text-left text-small text-ink-muted hover:border-ai">
                    {t.study.showLine}
                  </button>
                ) : (
                  <>
                    <span lang={lang} className="text-target-lg break-keep [overflow-wrap:anywhere]">{line.text}</span>
                    {showRoman && line.romanization ? <span className="text-small text-ink-muted">{line.romanization}</span> : null}
                    {at === 2 ? (
                      <span className="mt-1">{tx(line.translation)}</span>
                    ) : (
                      <button type="button" onClick={() => setOwn((o) => ({ ...o, [i]: 2 }))} className={TEXT_BUTTON}>
                        {t.study.showLineTranslation}
                      </button>
                    )}
                  </>
                )}
              </div>
              {canPlay ? (
                <span className="flex gap-1">
                  <button type="button" aria-label={t.study.repeatLine} onClick={() => void start(i, i)} className={ICON_BUTTON}>
                    <Play aria-hidden className="size-4 fill-current" />
                  </button>
                  <button type="button" aria-label={t.study.repeatLineSlow} onClick={() => void start(i, i, 0.75)} className={ICON_BUTTON}>
                    <Snail aria-hidden className="size-5" />
                  </button>
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
      <button type="button" onClick={() => setAll(lowest === 0 ? 1 : lowest === 1 ? 2 : initial)} className={`${TEXT_BUTTON} self-start`}>
        {lowest === 2 ? <EyeOff aria-hidden className="size-4" /> : <Eye aria-hidden className="size-4" />}
        {lowest === 0 ? t.study.showText : lowest === 1 ? t.study.showTranslation : initial === 0 ? t.study.hideAll : t.study.hideTranslation}
      </button>
    </div>
  );
}

/** Primeiro a língua em uso, depois a estrutura, a regra e o contraste. */
export function Grammar({ block, lang }: { block: Extract<LessonBlock, { kind: "grammar" }>; lang: Lang }) {
  const { t } = useI18n();
  const tx = useContentText();
  const [first, ...rest] = block.examples;
  const register = (ex: (typeof block.examples)[number]) => (ex.register ? <span className="text-small text-ink-muted">{t.lesson.register[ex.register]}</span> : null);
  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
          <div className="flex flex-col gap-1">
            <p lang={lang} className={`leading-snug break-keep [overflow-wrap:anywhere] ${first.text.length > 12 ? "text-h1" : "text-h1 sm:text-display"}`}>{first.text}</p>
            <p className="text-lg text-ink-muted">{tx(first.translation)}</p>
            {register(first)}
          </div>
          <AudioButton text={first.text} lang={lang} compact showSlow />
        </div>
        {rest.length > 0 ? (
          <ul className="flex flex-col divide-y divide-grid border-t border-grid">
            {rest.map((ex, i) => (
              <li key={i} className="grid grid-cols-[1fr_auto] items-center gap-x-4 py-2.5 sm:grid-cols-[3fr_2fr_auto]">
                <span lang={lang} className="text-2xl sm:text-target-lg leading-snug break-keep [overflow-wrap:anywhere]">{ex.text}</span>
                <span className="row-start-2 flex flex-col text-ink-muted sm:row-start-auto">
                  {tx(ex.translation)}
                  {register(ex)}
                </span>
                <AudioButton text={ex.text} lang={lang} compact />
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      {block.structure ? (
        <div className="flex flex-col gap-1 bg-accent px-5 py-4 text-on-accent">
          <h2 className="text-small">{t.study.structure}</h2>
          <p className="text-h1 leading-snug" lang={lang}>{block.structure}</p>
        </div>
      ) : null}

      <p className="max-w-prose text-lg leading-relaxed">
        <MixedText text={tx(block.explanation)} lang={lang} />
      </p>
      {block.contrast ? (
        <div className="flex max-w-prose flex-col gap-1 border-l-4 border-review pl-4">
          <h2 className="text-small font-semibold text-review">{t.study.contrast}</h2>
          <p className="leading-relaxed">
            <MixedText text={tx(block.contrast)} lang={lang} />
          </p>
        </div>
      ) : null}
    </div>
  );
}

/**
 * Shadowing + Speak: ouvir, repetir junto e, no Chrome e no Edge, falar para o reconhecimento
 * conferir se a frase foi entendida. A gravação para comparar fica só no navegador.
 */
export function Shadowing({ lines, lang }: { lines: Line[]; lang: Lang }) {
  const { t } = useI18n();
  const tx = useContentText();
  const { show: showRoman } = useRomanization();
  const [recording, setRecording] = useState(false);
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const { supported: canRecognize } = useRecognition(lang);

  useEffect(
    () => () => {
      // Sair da tela desliga o microfone.
      if (recorder.current?.state === "recording") recorder.current.stop();
    },
    [],
  );

  const toggle = async () => {
    if (recording) {
      recorder.current?.stop();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks: Blob[] = [];
      const rec = new MediaRecorder(stream);
      rec.ondataavailable = (e) => chunks.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        setUrl((old) => {
          if (old) URL.revokeObjectURL(old);
          return URL.createObjectURL(new Blob(chunks, { type: rec.mimeType }));
        });
        setRecording(false);
      };
      recorder.current = rec;
      rec.start();
      setRecording(true);
      setError(null);
    } catch {
      setError(t.lesson.micError);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex max-w-prose flex-col gap-1">
        <p>{t.lesson.shadowingHelp}</p>
        <p className="text-small text-ink-muted">{canRecognize ? t.lesson.speak.note : t.lesson.speak.unavailable}</p>
      </div>
      <ol className="flex flex-col divide-y divide-grid border-y border-grid">
        {lines.map((line, i) => (
          <li key={i} className="flex flex-col gap-2 py-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex min-w-0 flex-col">
                <span lang={lang} className="text-target-lg break-keep [overflow-wrap:anywhere]">{line.text}</span>
                {showRoman && line.romanization ? <span className="text-small text-ink-muted">{line.romanization}</span> : null}
                <span className="text-ink-muted">{tx(line.translation)}</span>
              </div>
              <AudioButton text={line.text} lang={lang} showSlow compact />
            </div>
            <SpeakLine text={line.text} accept={line.speechAccept} lang={lang} />
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" onClick={toggle}>{recording ? t.lesson.stopRecording : t.lesson.record}</Button>
        {url ? <audio controls src={url} className="h-11" /> : null}
      </div>
      {error ? <p className="text-small text-ink-muted">{error}</p> : null}
    </div>
  );
}

/** Abertura da Missão: a cena, o que conseguir e como ela é avaliada. */
export function MissionBrief({ scene, goals }: { scene: LocalizedText; goals: LocalizedText[] }) {
  const { t } = useI18n();
  const tx = useContentText();
  return (
    <div className="flex flex-col gap-7">
      <p className="max-w-prose text-h2 leading-relaxed">{tx(scene)}</p>
      <div className="flex flex-col gap-2">
        <h2 className="font-semibold">{t.lesson.mission.goals}</h2>
        <ol className="flex flex-col divide-y divide-grid border-y border-grid">
          {goals.map((g, i) => (
            <li key={i} className="flex items-baseline gap-4 py-3">
              <span aria-hidden className="w-4 text-right font-semibold tabular-nums text-ink-muted">{i + 1}</span>
              {tx(g)}
            </li>
          ))}
        </ol>
      </div>
      <p className="max-w-prose text-small text-ink-muted">{t.lesson.mission.rule}</p>
    </div>
  );
}
