"use client";

import { ChevronDown, Search, X } from "lucide-react";
import { useDeferredValue, useEffect, useId, useMemo, useState, useSyncExternalStore } from "react";
import { MixedText } from "@/components/dashboard/mixed-text";
import { useContentText, useI18n } from "@/components/i18n/i18n-provider";
import { AudioButton, VoiceNotice } from "@/components/learning/audio-button";
import { RomanizationToggle } from "@/components/learning/romanization-toggle";
import { useAudio } from "@/components/learning/use-audio";
import { useRomanization } from "@/components/learning/use-romanization";
import { Dialogue, Grammar } from "@/components/lesson/blocks";
import { LocalLink as Link } from "@/components/nav/local-link";
import { normalizeSearch, searchNotes, type LessonNotes, type NoteItem } from "@/modules/learning/notes";

type Lang = "ja" | "ko";

function subscribeHash(notify: () => void) {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
}

const useHash = () => useSyncExternalStore(subscribeHash, () => decodeURIComponent(window.location.hash.slice(1)), () => "");

/** O caderno: uma seção por aula aberta, com busca em tudo. O endereço `#id-da-aula` abre a aula certa. */
export function NotesBook({ lessons: inOrder, lang }: { lessons: LessonNotes[]; lang: Lang }) {
  const { t, format } = useI18n();
  const tx = useContentText();
  // A mais recente primeiro: é a que se consulta mais.
  const lessons = useMemo(() => [...inOrder].reverse(), [inOrder]);
  const hash = useHash();
  const searchId = useId();
  const [query, setQuery] = useState("");
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const deferred = useDeferredValue(query);
  const searching = normalizeSearch(deferred) !== "";
  const found = useMemo(() => searchNotes(lessons, deferred, tx), [lessons, deferred, tx]);

  const target = lessons.some((l) => l.id === hash) ? hash : null;
  const byDefault = target ?? lessons[0]?.id;
  const isOpen = (id: string) => searching || (toggled[id] ?? id === byDefault);

  // A lista chega depois da navegação (Suspense): o navegador não encontra a âncora sozinho.
  useEffect(() => {
    if (target) document.getElementById(target)?.scrollIntoView();
  }, [target]);

  if (lessons.length === 0) {
    return (
      <div className="flex flex-col items-start gap-4 border-t border-grid pt-6">
        <p className="max-w-prose text-lg">{t.today.notesEmpty}</p>
        <Link href="/learn" className="inline-flex min-h-12 items-center rounded-[var(--radius-control)] bg-ai px-6 font-semibold text-on-ai">
          {t.path.backToPath}
        </Link>
      </div>
    );
  }

  return (
    <div data-lang-theme={lang} className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <div role="search" className="relative min-w-0 flex-1 basis-72">
          <label htmlFor={searchId} className="sr-only">
            {t.today.notesSearch}
          </label>
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-ink-muted" />
          <input
            id={searchId}
            type="text"
            inputMode="search"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setQuery("");
            }}
            placeholder={t.today.notesPlaceholder}
            className="min-h-12 w-full rounded-[var(--radius-control)] border border-ink-muted/60 bg-sheet pr-12 pl-12 placeholder:text-ink-muted"
          />
          {query ? (
            <button type="button" onClick={() => setQuery("")} aria-label={t.today.notesClear} className="absolute top-1/2 right-1 grid size-11 -translate-y-1/2 place-items-center text-ink-muted hover:text-ink">
              <X aria-hidden className="size-5" />
            </button>
          ) : null}
        </div>
        <RomanizationToggle />
      </div>
      <p aria-live="polite" className={searching ? "text-ink-muted" : "sr-only"}>
        {!searching
          ? ""
          : found.length === 0
            ? format(t.today.notesNotFound, { query: deferred.trim() })
            : found.length === 1
              ? t.today.notesFoundOne
              : format(t.today.notesFoundMany, { count: found.length })}
      </p>
      <VoiceNotice lang={lang} />

      <div className="grid gap-10 lg:grid-cols-[210px_minmax(0,1fr)]">
        <nav aria-label={t.today.notesLessons} className="sticky top-6 hidden max-h-[calc(100dvh-3rem)] self-start overflow-y-auto lg:block">
          <ol className="flex flex-col border-l border-grid">
            {found.map((l) => (
              <li key={l.id}>
                <a
                  href={`#${l.id}`}
                  onClick={() => {
                    setToggled((old) => ({ ...old, [l.id]: true }));
                    // Mesmo endereço não gera hashchange: rola de qualquer jeito.
                    document.getElementById(l.id)?.scrollIntoView();
                  }}
                  className={`-ml-px flex min-h-11 items-center gap-2 border-l-2 py-1.5 pl-3 text-small ${isOpen(l.id) ? "border-ink font-semibold" : "border-transparent text-ink-muted hover:text-ink"}`}
                >
                  <span className="w-6 shrink-0">{l.number}</span>
                  <span>
                    <MixedText text={tx(l.title)} lang={lang} />
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="flex min-w-0 flex-col">
          {found.map((l) => (
            <LessonSection key={l.id} notes={l} lang={lang} open={isOpen(l.id)} fixed={searching} onToggle={() => setToggled((old) => ({ ...old, [l.id]: !isOpen(l.id) }))} />
          ))}
        </div>
      </div>
    </div>
  );
}

function LessonSection({ notes, lang, open, fixed, onToggle }: { notes: LessonNotes; lang: Lang; open: boolean; fixed: boolean; onToggle: () => void }) {
  const { t } = useI18n();
  const tx = useContentText();
  const title = (
    <>
      <span className="w-9 shrink-0 text-body font-normal text-ink-muted">{notes.number}</span>
      <span className="flex-1">
        <MixedText text={tx(notes.title)} lang={lang} />
      </span>
    </>
  );
  return (
    <section id={notes.id} aria-labelledby={`${notes.id}-title`} className="scroll-mt-4 border-b border-grid first:border-t">
      <h2 id={`${notes.id}-title`} className="text-xl font-semibold">
        {fixed ? (
          <span className="flex items-baseline py-4">{title}</span>
        ) : (
          <button type="button" aria-expanded={open} aria-controls={`${notes.id}-body`} onClick={onToggle} className="flex min-h-14 w-full items-center py-3 text-left hover:text-ai">
            {title}
            <ChevronDown aria-hidden className={`size-5 shrink-0 text-ink-muted transition-transform ${open ? "rotate-180" : ""}`} />
          </button>
        )}
      </h2>
      {open ? (
        <div id={`${notes.id}-body`} className="flex flex-col gap-10 pt-2 pb-10">
          {notes.characters.length > 0 ? <Characters items={notes.characters} lang={lang} /> : null}
          {notes.words.length > 0 ? <Words items={notes.words} lang={lang} /> : null}
          {notes.grammar.map((g, i) => (
            <Part key={i} title={tx(g.title)} kind={t.today.notesGrammar} lang={lang}>
              <Grammar block={g} lang={lang} />
            </Part>
          ))}
          {notes.dialogues.map((d, i) => (
            <Part key={i} title={d.title ? tx(d.title) : t.lesson.blocks.dialogue} kind={d.title ? t.lesson.blocks.dialogue : undefined} lang={lang}>
              <Dialogue startRevealed lines={d.lines} lang={lang} />
            </Part>
          ))}
          {notes.culture.map((c, i) => (
            <Part key={i} title={tx(c.title)} kind={t.today.notesCulture} lang={lang}>
              <p className="max-w-prose leading-relaxed">
                <MixedText text={tx(c.text)} lang={lang} />
              </p>
            </Part>
          ))}
          <Link href={`/learn/${notes.id}`} className="inline-flex min-h-11 items-center self-start text-ai underline underline-offset-4">
            {t.today.notesGoLesson}
          </Link>
        </div>
      ) : null}
    </section>
  );
}

function Part({ title, kind, lang, children }: { title: string; kind?: string; lang: Lang; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="flex flex-wrap items-baseline gap-x-3 text-lg font-semibold">
        <span>
          <MixedText text={title} lang={lang} />
        </span>
        {kind ? <span className="text-small font-normal text-ink-muted">{kind}</span> : null}
      </h3>
      {children}
    </div>
  );
}

/** Caracteres em quadrados de caligrafia; tocar num deles fala o som, quando há voz. */
function Characters({ items, lang }: { items: NoteItem[]; lang: Lang }) {
  const { t, format } = useI18n();
  const tx = useContentText();
  const { play, canPlay } = useAudio(lang);
  const { show } = useRomanization();
  const hints = items.filter((i) => i.mnemonic);
  const cell = "flex aspect-square w-full flex-col items-center justify-center gap-1";
  return (
    <Part title={t.today.notesCharacters} lang={lang}>
      <ul className="grid grid-cols-5 border-t border-l border-grid bg-sheet sm:grid-cols-8">
        {items.map((i) => {
          const inside = (
            <>
              <span lang={lang} className="text-3xl leading-none sm:text-4xl">{i.text}</span>
              {show && i.romanization ? <span className="text-small text-ink-muted">{i.romanization}</span> : null}
            </>
          );
          return (
            <li key={i.id} className="border-r border-b border-grid">
              {canPlay ? (
                <button type="button" onClick={() => play({ text: i.text })} aria-label={format(t.today.listen, { text: i.text })} className={`${cell} hover:bg-paper focus-visible:-outline-offset-2`}>
                  {inside}
                </button>
              ) : (
                <div className={cell}>{inside}</div>
              )}
            </li>
          );
        })}
      </ul>
      {hints.length > 0 ? (
        <details>
          <summary className="flex min-h-11 cursor-pointer items-center text-ai underline underline-offset-4">{t.today.notesHints}</summary>
          <dl className="grid gap-x-8 sm:grid-cols-2">
            {hints.map((i) => (
              <div key={i.id} className="flex items-baseline gap-4 border-b border-grid py-2">
                <dt lang={lang} className="w-8 shrink-0 text-2xl">{i.text}</dt>
                <dd className="text-small">
                  <MixedText text={tx(i.mnemonic!)} lang={lang} />
                </dd>
              </div>
            ))}
          </dl>
        </details>
      ) : null}
    </Part>
  );
}

function Words({ items, lang }: { items: NoteItem[]; lang: Lang }) {
  const { t } = useI18n();
  const tx = useContentText();
  const { show } = useRomanization();
  return (
    <Part title={t.today.notesWords} lang={lang}>
      <ul className="grid gap-x-10 xl:grid-cols-2">
        {items.map((i) => (
          <li key={i.id} className="flex items-center justify-between gap-4 border-b border-grid py-2.5">
            <div className="flex min-w-0 flex-col">
              <span lang={lang} className={`leading-snug ${i.text.length > 8 ? "text-xl" : "text-2xl"}`}>{i.text}</span>
              <span>
                <MixedText text={tx(i.meaning)} lang={lang} />
              </span>
              <span className="text-small text-ink-muted">
                {i.reading && i.reading !== i.text ? <span lang={lang}>{i.reading} </span> : null}
                {show ? i.romanization : null}
                {i.register ? ` (${t.lesson.register[i.register]})` : null}
              </span>
            </div>
            <AudioButton text={i.reading ?? i.text} lang={lang} />
          </li>
        ))}
      </ul>
    </Part>
  );
}
