"use client";

import { useState } from "react";
import { useI18n } from "@/components/i18n/i18n-provider";
import { AudioButton } from "@/components/learning/audio-button";
import { CharacterStage } from "@/components/learning/character-stage";
import { Button } from "@/components/ui/button";
import { answerRecall, type RecallState } from "@/modules/library/recall";
import type { LibraryChar } from "@/server/learning/library";
import { hasSound, useReading } from "./use-reading";

type Props = { chars: LibraryChar[]; lang: "ja" | "ko"; onAnother: () => void; onExit: () => void };

/** Vê o caractere, lembra a leitura, vira para conferir. Só estudo: nada é gravado. */
export function RecallRound({ chars, lang, onAnother, onExit }: Props) {
  const { t, format } = useI18n();
  const r = t.library.recall;
  const reading = useReading();
  const [state, setState] = useState<RecallState<LibraryChar>>({ queue: chars, done: 0, repeated: 0 });
  const [repeated, setRepeated] = useState<LibraryChar[]>([]);
  const [flipped, setFlipped] = useState(false);
  const char = state.queue[0];

  const answer = (remembered: boolean) => {
    if (!remembered && !repeated.includes(char)) setRepeated([...repeated, char]);
    setState(answerRecall(state, remembered));
    setFlipped(false);
  };

  if (!char) {
    return (
      <section aria-labelledby="recall-done" className="mx-auto flex w-full max-w-md flex-col gap-5 py-6">
        <h2 id="recall-done" className="text-h2 font-semibold">{r.doneTitle}</h2>
        <div role="status" className="flex flex-col gap-3">
          <p>{repeated.length === 0 ? r.doneAll : r.doneRepeated}</p>
          {repeated.length > 0 ? (
            <ul className="flex flex-wrap gap-x-6 gap-y-3">
              {repeated.map((c) => (
                <li key={c.itemId} className="flex flex-col items-center">
                  <span lang={lang} className="text-5xl leading-tight">{c.text}</span>
                  <span className="text-small text-ink-muted">{reading(c, "short")}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-3">
          <Button autoFocus onClick={onAnother}>{r.another}</Button>
          <Button variant="secondary" onClick={onExit}>{r.exit}</Button>
        </div>
        <p className="text-small text-ink-muted">{r.note}</p>
      </section>
    );
  }

  return (
    <section aria-labelledby="recall-title" className="mx-auto flex w-full max-w-sm flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <Button variant="ghost" className="-ml-5" onClick={onExit}>{r.exit}</Button>
        <p className="text-small text-ink-muted tabular-nums">{format(r.progress, { done: state.done, total: chars.length })}</p>
      </div>
      <h2 id="recall-title" className="text-center text-h2">{r.title}</h2>
      <CharacterStage text={char.text} lang={lang} />
      {/* A altura fica reservada: virar não empurra os botões. */}
      <div role="status" className="flex min-h-28 flex-col items-center gap-2 text-center">
        {flipped ? (
          <>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <p className="text-h1 font-semibold">{reading(char)}</p>
              {hasSound(char.text) ? <AudioButton text={char.text} lang={lang} /> : null}
            </div>
            {char.mnemonic ? <p className="text-ink-muted">{char.mnemonic}</p> : null}
          </>
        ) : null}
      </div>
      {flipped ? (
        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" onClick={() => answer(false)}>{r.again}</Button>
          <Button autoFocus onClick={() => answer(true)}>{r.remembered}</Button>
        </div>
      ) : (
        <Button key={`${char.itemId}-${state.done}-${state.repeated}`} autoFocus onClick={() => setFlipped(true)}>{r.flip}</Button>
      )}
      <p className="text-center text-small text-ink-muted">{r.note}</p>
    </section>
  );
}
