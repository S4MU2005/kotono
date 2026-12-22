"use client";

import { useId, useState } from "react";
import { useI18n } from "@/components/i18n/i18n-provider";
import { AudioButton } from "@/components/learning/audio-button";
import { FINALS, finalSound, INITIALS, syllable, syllableReading, vowelPlace, VOWELS } from "@/modules/library/syllable";
import type { LibraryWord } from "@/server/learning/library";
import { TracePad } from "./trace-pad";

/** Junta começo, vogal e consoante de baixo num bloco de verdade, com som, e deixa escrevê-lo. */
export function SyllableBuilder({ words }: { words: LibraryWord[] }) {
  const { t, format } = useI18n();
  const b = t.library.builder;
  const [initial, setInitial] = useState<string>("ㅎ");
  const [vowel, setVowel] = useState<string>("ㅏ");
  const [final, setFinal] = useState<string>("ㄴ");
  const [guide, setGuide] = useState(true);

  const block = syllable(initial, vowel, final);
  const reading = syllableReading(initial, vowel, final);
  const sound = finalSound(final);
  const seen = words.filter((w) => w.text.includes(block)).slice(0, 3);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex min-w-0 flex-col gap-6">
        {/* No celular o bloco fica preso no alto, para ver a mudança a cada letra. */}
        <div className="sticky top-0 z-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-grid bg-paper py-3 lg:static">
          <p aria-live="polite" className="flex items-baseline gap-4">
            <span lang="ko" className="text-7xl leading-none">{block}</span>
            <span className="text-h2 text-ink-muted">{reading}</span>
          </p>
          <AudioButton text={block} lang="ko" />
        </div>
        <Letters label={b.initial} letters={INITIALS} value={initial} onChange={setInitial} />
        <Letters label={b.vowel} letters={VOWELS} value={vowel} onChange={setVowel} />
        <Letters label={b.final} letters={["", ...FINALS]} value={final} onChange={setFinal} />
      </div>
      <section aria-label={b.deskTitle} className="mx-auto flex w-full max-w-sm flex-col gap-3 lg:sticky lg:max-w-80 lg:top-6 lg:self-start">
        <h2 className="font-semibold">{b.deskTitle}</h2>
        <TracePad key={block} text={block} lang="ko" label={format(t.library.writing.pad, { reading })} model={guide ? "guide" : "hidden"} />
        <label className="flex min-h-11 cursor-pointer items-center gap-3">
          <input type="checkbox" checked={guide} onChange={(e) => setGuide(e.target.checked)} className="size-5 accent-ai" />
          {b.guide}
        </label>
        <ul className="flex flex-col gap-1">
          <li>{b.place[vowelPlace(vowel)]}</li>
          {initial === "ㅇ" ? <li><span lang="ko">ㅇ</span> {b.silent}</li> : null}
          {sound ? <li><span lang="ko">{final}</span> {format(b.finalSound, { sound })}</li> : null}
        </ul>
        {seen.length > 0 ? (
          <div>
            <h3 className="text-small text-ink-muted">{b.seenIn}</h3>
            <ul>
              {seen.map((w) => (
                <li key={w.text}><span lang="ko" className="text-xl">{w.text}</span> <span className="text-ink-muted">{w.meaning}</span></li>
              ))}
            </ul>
          </div>
        ) : null}
        <p className="text-small text-ink-muted">{t.library.writing.compare}</p>
      </section>
    </div>
  );
}

function Letters({ label, letters, value, onChange }: { label: string; letters: readonly string[]; value: string; onChange: (letter: string) => void }) {
  const { t } = useI18n();
  const name = useId();
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">{label}</legend>
      <div className="flex flex-wrap gap-1.5">
        {letters.map((letter) => (
          <label
            key={letter || "none"}
            className="relative grid h-11 min-w-11 cursor-pointer place-items-center rounded-[8px] border border-grid bg-sheet px-2 hover:border-ink-muted has-checked:border-ink has-checked:bg-accent has-checked:text-on-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ai"
          >
            <input type="radio" name={name} checked={value === letter} onChange={() => onChange(letter)} className="absolute inset-0 cursor-pointer opacity-0" />
            {letter ? <span lang="ko" className="text-xl leading-none">{letter}</span> : <span className="text-small">{t.library.builder.noFinal}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
