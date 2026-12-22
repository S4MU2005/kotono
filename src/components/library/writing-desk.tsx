"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { useI18n } from "@/components/i18n/i18n-provider";
import { AudioButton } from "@/components/learning/audio-button";
import { LocalLink as Link } from "@/components/nav/local-link";
import { Button } from "@/components/ui/button";
import { recallPool, recallRound } from "@/modules/library/recall";
import { flatten, notTaught, rowHint, scriptGroups, SCRIPTS, type Script } from "@/modules/library/script-table";
import type { LibraryChar, LibraryWord } from "@/server/learning/library";
import { IconButton, Segmented, tabPanelProps, Tabs } from "./controls";
import { RecallRound } from "./recall-round";
import { ScriptGrid, ScriptLegend } from "./script-grid";
import { SyllableBuilder } from "./syllable-builder";
import { TracePad } from "./trace-pad";
import { hasSound, useReading } from "./use-reading";

type View = Script | "builder";
type Props = { chars: LibraryChar[]; words: LibraryWord[]; lang: "ja" | "ko" };

/** Escrita: a tabela, a folha para traçar e a rodada de leitura. */
export function WritingDesk({ chars, words, lang }: Props) {
  const { t } = useI18n();
  const w = t.library.writing;
  const [view, setView] = useState<View>(SCRIPTS[lang][0]);
  const [round, setRound] = useState<{ id: string; chars: LibraryChar[] } | null>(null);

  const [returned, setReturned] = useState(false);

  const start = () => {
    const id = String(Date.now());
    setRound({ id, chars: recallRound(chars, id) });
  };
  if (round) {
    return <RecallRound key={round.id} chars={round.chars} lang={lang} onAnother={start} onExit={() => { setRound(null); setReturned(true); }} />;
  }

  const count = (script: Script) => scriptGroups(script, chars).flatMap((g) => g.rows).reduce((n, r) => n + r.items.length, 0);
  const tabs =
    lang === "ja"
      ? [{ id: "hiragana" as View, label: t.writing.hiragana, count: count("hiragana") }, { id: "katakana" as View, label: t.writing.katakana, count: count("katakana") }]
      : [{ id: "hangul" as View, label: w.letters, count: count("hangul") }, { id: "builder" as View, label: w.builder }];

  return (
    <div className="flex flex-col gap-6">
      <p>{lang === "ja" ? w.jaIntro : w.koIntro}</p>
      <RecallEntry chars={chars} onStart={start} focusStart={returned} />
      <Tabs base="script" label={w.scripts} tabs={tabs} value={view} onChange={setView} />
      <div {...tabPanelProps("script", view)}>
        {view === "builder" ? <SyllableBuilder words={words} /> : <ScriptView key={view} script={view} chars={chars} lang={lang} />}
      </div>
    </div>
  );
}

function masteredIn(chars: LibraryChar[], script: Script) {
  const own = flatten(scriptGroups(script, chars));
  return { known: own.filter((c) => c.status === "known").length, total: own.length };
}

function RecallEntry({ chars, onStart, focusStart }: { chars: LibraryChar[]; onStart: () => void; focusStart: boolean }) {
  const { t, format } = useI18n();
  const r = t.library.recall;
  const { learning, seen } = recallPool(chars);
  if (learning.length + seen.length === 0) {
    const none = chars.every((c) => c.status === "new");
    return (
      <p className="text-ink-muted">
        {none ? r.noneOpened : r.allKnown}{" "}
        {none ? <Link href="/learn" className="inline-flex min-h-11 items-center text-ai underline underline-offset-4">{t.library.openPath}</Link> : null}
      </p>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
      <Button autoFocus={focusStart} onClick={onStart}>{r.start}</Button>
      <p className="text-small text-ink-muted">{format(r.count, { learning: learning.length, seen: seen.length })}</p>
    </div>
  );
}

function ScriptView({ script, chars, lang }: { script: Script; chars: LibraryChar[]; lang: "ja" | "ko" }) {
  const { t, format } = useI18n();
  const w = t.library.writing;
  const reading = useReading();
  const groups = useMemo(() => scriptGroups(script, chars), [script, chars]);
  const order = useMemo(() => flatten(groups), [groups]);
  const [selectedId, setSelectedId] = useState(() => (order.find((c) => c.status === "learning") ?? order[0])?.itemId);
  const [mode, setMode] = useState<"guide" | "memory">("guide");
  const [revealed, setRevealed] = useState(false);
  const desk = useRef<HTMLElement>(null);

  const index = order.findIndex((c) => c.itemId === selectedId);
  const char = order[index];
  if (!char) return null;

  const select = (c: LibraryChar) => {
    setSelectedId(c.itemId);
    setRevealed(false);
  };
  const pick = (c: LibraryChar) => {
    select(c);
    // No celular a folha fica acima da tabela: traz de volta à vista.
    const box = desk.current?.getBoundingClientRect();
    if (box && box.bottom < window.innerHeight / 2) {
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      desk.current?.scrollIntoView({ block: "start", behavior: still ? "auto" : "smooth" });
    }
  };
  const step = (by: number) => select(order[(index + by + order.length) % order.length]);

  const hidden = mode === "memory" && !revealed;
  const hint = rowHint(groups, char);
  // じ e ぢ se leem "ji": a linha diz qual escrever.
  const prompt = hint === null ? reading(char) : `${reading(char)} (${hint ? format(w.row, { row: hint }) : w.vowelRow})`;
  const missing = notTaught(groups);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <section ref={desk} aria-label={w.desk} className="mx-auto flex w-full max-w-sm scroll-mt-4 flex-col gap-3 lg:sticky lg:top-6 lg:order-2 lg:max-w-80 lg:self-start">
        <Segmented
          label={w.mode}
          value={mode}
          onChange={(m) => {
            setMode(m);
            setRevealed(false);
          }}
          options={[{ id: "guide", label: w.withGuide }, { id: "memory", label: w.fromMemory }]}
        />
        <div className="flex items-center gap-2">
          <IconButton label={w.previous} onClick={() => step(-1)}><ChevronLeft aria-hidden className="size-6" /></IconButton>
          <p aria-live="polite" className="flex-1 text-center text-lg leading-tight font-semibold">
            {mode === "memory" ? format(w.writeFor, { reading: prompt }) : prompt}
            {hidden ? null : <span className="sr-only" lang={lang}> {char.text}</span>}
          </p>
          <IconButton label={w.next} onClick={() => step(1)}><ChevronRight aria-hidden className="size-6" /></IconButton>
        </div>
        <TracePad
          key={`${char.itemId}-${mode}`}
          text={char.text}
          lang={lang}
          label={format(w.pad, { reading: prompt })}
          model={mode === "guide" ? "guide" : revealed ? "model" : "hidden"}
        />
        <div className="flex flex-wrap items-center gap-2">
          {mode === "memory" ? (
            <Button variant="secondary" aria-pressed={revealed} onClick={() => setRevealed(!revealed)}>
              {revealed ? w.hideModel : w.showModel}
            </Button>
          ) : null}
          {hasSound(char.text) ? <AudioButton text={char.text} lang={lang} showSlow={mode === "guide"} /> : null}
        </div>
        {char.mnemonic && !hidden ? <p>{char.mnemonic}</p> : null}
        <p className="text-small text-ink-muted">{mode === "memory" ? w.memoryTable : null} {w.compare}</p>
      </section>

      <div className="flex min-w-0 flex-col gap-6 lg:order-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <p>{format(w.mastered, masteredIn(chars, script))}</p>
          <ScriptLegend />
        </div>
        <ScriptGrid groups={groups} lang={lang} selectedId={char.itemId} hideCharacters={mode === "memory"} onSelect={pick} />
        {mode === "guide" && (missing.length > 0 || script === "katakana") ? (
          <p className="text-small text-ink-muted">
            {missing.length > 0 ? <><span lang={lang} className="text-body">{missing.join(" ")}</span> {w.notTaught} </> : null}
            {script === "katakana" ? w.marksInKatakana : null}
          </p>
        ) : null}
      </div>
    </div>
  );
}
