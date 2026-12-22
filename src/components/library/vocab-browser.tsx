"use client";

import { Check, ChevronDown, Download, Search } from "lucide-react";
import { Fragment, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { When } from "@/components/dashboard/when";
import { useI18n } from "@/components/i18n/i18n-provider";
import { useRomanization } from "@/components/learning/use-romanization";
import { LocalLink as Link } from "@/components/nav/local-link";
import { Button } from "@/components/ui/button";
import { csvRow, matchesSearch } from "@/modules/library/search";
import type { Messages } from "@/modules/i18n/messages";
import type { LibraryEntry, LibrarySentence, NextWords } from "@/server/learning/library";
import { Segmented, SoundIcon, tabPanelProps, Tabs } from "./controls";
import { hasSound, useReading } from "./use-reading";

type Lang = "ja" | "ko";
type Tab = "words" | "characters";
type Filter = "all" | "learning" | "known";
type Cover = "none" | "meaning" | "word";

const isCharacter = (e: LibraryEntry) => e.kind === "kana" || e.kind === "jamo" || e.kind === "kanji";

function toCsv(entries: LibraryEntry[], t: Messages) {
  const c = t.vocab.csv;
  return [
    csvRow([c.text, c.reading, c.romanization, c.meaning, c.status, c.next]),
    ...entries.map((e) => csvRow([e.text, e.reading ?? "", e.romanization ?? "", e.meaning, e.status === "known" ? t.vocab.knownOne : t.vocab.learning, e.nextDueAt])),
  ].join("\n");
}

export function VocabBrowser({ entries, lang, next }: { entries: LibraryEntry[]; lang: Lang; next: NextWords | null }) {
  const { t, format } = useI18n();
  const v = t.library.vocab;
  const characters = entries.filter(isCharacter);
  const words = entries.filter((e) => !isCharacter(e));
  // Quem só praticou letras começa onde tem o que ver.
  const [tab, setTab] = useState<Tab>(words.length === 0 && characters.length > 0 ? "characters" : "words");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [cover, setCover] = useState<Cover>("none");
  const [open, setOpen] = useState<string | null>(null);
  const [revealed, setRevealed] = useState<ReadonlySet<string>>(new Set());

  const own = tab === "words" ? words : characters;
  const shown = useMemo(
    () => own.filter((e) => (filter === "all" || e.status === filter) && matchesSearch(query, [e.text, e.reading, e.romanization, e.meaning])),
    [own, filter, query],
  );

  const exportCsv = () => {
    // A marca de ordem de bytes faz o Excel abrir em UTF-8.
    const url = URL.createObjectURL(new Blob(["\uFEFF" + toCsv(entries, t)], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `kotono-vocabulario-${lang}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };
  const press = (id: string) => {
    if (cover === "none") return setOpen(open === id ? null : id);
    const nextSet = new Set(revealed);
    if (!nextSet.delete(id)) nextSet.add(id);
    setRevealed(nextSet);
  };

  return (
    <div className="flex flex-col gap-5">
      <Tabs
        base="vocab"
        label={v.kinds}
        value={tab}
        onChange={(id) => {
          setTab(id);
          setOpen(null);
        }}
        tabs={[{ id: "words", label: v.words, count: words.length }, { id: "characters", label: v.characters, count: characters.length }]}
      />
      <div {...tabPanelProps("vocab", tab)} className="flex flex-col gap-5">
        {own.length === 0 ? (
          <Empty tab={tab} lang={lang} next={next} />
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-3">
              <label className="relative min-w-60 flex-1">
                <span className="sr-only">{t.vocab.search}</span>
                <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-ink-muted" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.vocab.searchPlaceholder}
                  className="min-h-13 w-full rounded-[var(--radius-control)] border border-grid bg-sheet pr-3 pl-11 placeholder:text-ink-muted"
                />
              </label>
              <Segmented
                label={t.vocab.filter}
                value={filter}
                onChange={setFilter}
                options={[{ id: "all", label: t.vocab.all }, { id: "learning", label: t.vocab.learning }, { id: "known", label: t.vocab.known }]}
              />
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <Segmented
                label={v.show}
                value={cover}
                onChange={(c) => {
                  setCover(c);
                  setOpen(null);
                  setRevealed(new Set());
                }}
                options={[{ id: "none", label: v.showAll }, { id: "meaning", label: v.coverMeaning }, { id: "word", label: v.coverWord }]}
              />
              {cover !== "none" ? (
                <p className="flex flex-wrap items-center gap-x-3 text-small text-ink-muted">
                  {v.coverHint}
                  {revealed.size > 0 ? (
                    <button type="button" onClick={() => setRevealed(new Set())} className="min-h-11 text-ai underline underline-offset-4">{v.coverAgain}</button>
                  ) : null}
                </p>
              ) : null}
            </div>

            <div className="flex items-center justify-between gap-4 text-small text-ink-muted">
              <p role="status">{shown.length === 0 ? t.vocab.noMatch : shown.length === 1 ? v.resultOne : format(v.results, { count: shown.length })}</p>
              <button type="button" onClick={exportCsv} className="inline-flex min-h-11 items-center gap-2 hover:text-ink">
                <Download aria-hidden className="size-4" /> {t.vocab.export}
              </button>
            </div>

            {shown.length === 0 ? (
              <Button variant="secondary" className="self-start" onClick={() => { setQuery(""); setFilter("all"); }}>{v.clearSearch}</Button>
            ) : (
              <ul className={`-mt-3 border-t border-grid ${tab === "characters" ? "sm:grid sm:grid-cols-2 sm:gap-x-8" : ""}`}>
                {shown.map((e) => (
                  <Row key={e.itemId} entry={e} lang={lang} cover={revealed.has(e.itemId) ? "none" : cover} testing={cover !== "none"} open={open === e.itemId} onPress={() => press(e.itemId)} />
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  );
}

type RowProps = { entry: LibraryEntry; lang: Lang; cover: Cover; testing: boolean; open: boolean; onPress: () => void };

function Row({ entry: e, lang, cover, testing, open, onPress }: RowProps) {
  const { t } = useI18n();
  const reading = useReading();
  const character = isCharacter(e);
  const slot = (narrow = false) => (
    <span className={`inline-flex min-h-8 items-center border-b-2 border-dashed border-ink-muted text-small text-ink-muted ${narrow ? "w-10" : "w-36"}`}>
      <span className={narrow ? "sr-only" : ""}>{t.library.vocab.covered}</span>
    </span>
  );
  // Coberto = fora da página, não só escondido. O som também entrega a palavra.
  const audible = cover !== "word" && e.kind !== "grammar_point" && hasSound(e.text);
  return (
    <li className={open ? "paper-card my-2 rounded-[var(--radius-panel)] px-3 sm:col-span-2 sm:px-5" : "border-b border-grid"}>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onPress}
          aria-expanded={testing ? cover === "none" : open}
          aria-controls={open ? `details-${e.itemId}` : undefined}
          className={`grid min-h-18 min-w-0 flex-1 items-center gap-x-6 py-3 text-left ${character ? "grid-cols-[3.5rem_minmax(0,1fr)_auto]" : "grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_8.5rem]"}`}
        >
          {cover === "word" ? slot(character) : <span lang={lang} className={character ? "text-4xl leading-tight" : "text-target-lg leading-snug"}>{e.text}</span>}
          {cover === "meaning" ? slot() : <span className={character ? "text-lg" : ""}>{character ? reading(e) : e.meaning}</span>}
          <span className={`flex items-center justify-end gap-2 text-small text-ink-muted ${character ? "" : "col-start-2 row-span-2 row-start-1 sm:col-start-3 sm:row-span-1"}`}>
            {e.status === "known" ? <Check aria-hidden strokeWidth={3} className="size-4 text-success" /> : null}
            <span className={character ? "sr-only" : "sr-only sm:not-sr-only"}>{e.status === "known" ? t.vocab.knownOne : t.vocab.learning}</span>
            {testing ? null : <ChevronDown aria-hidden className={`size-5 transition-transform ${open ? "rotate-180" : ""}`} />}
          </span>
        </button>
        {audible ? <SoundIcon text={e.reading ?? e.text} lang={lang} /> : cover === "word" ? <span className="size-11 shrink-0" /> : null}
      </div>
      {open ? <Details entry={e} lang={lang} /> : null}
    </li>
  );
}

function Details({ entry: e, lang }: { entry: LibraryEntry; lang: Lang }) {
  const { t } = useI18n();
  const v = t.library.vocab;
  const character = isCharacter(e);
  const link = "inline-flex min-h-11 items-center text-ai underline underline-offset-4";
  return (
    <div id={`details-${e.itemId}`} className={`grid gap-x-10 gap-y-6 border-t border-grid py-5 ${character ? "" : "md:grid-cols-[minmax(0,1fr)_17rem]"}`}>
      {character ? null : (
        <div className="flex min-w-0 flex-col gap-3">
          {e.sentences.length > 0 ? (
            <Sentences sentences={e.sentences} lang={lang} />
          ) : (
            <p className="text-ink-muted">{e.kind === "grammar_point" ? v.grammarHint : v.noSentences}</p>
          )}
        </div>
      )}
      <dl className="flex flex-col gap-3">
        {!character && e.reading && e.reading !== e.text ? <Fact name={v.reading[lang]}><span lang={lang} className="text-xl">{e.reading}</span></Fact> : null}
        {!character && e.romanization ? <Fact name={v.romanization}><Romanization text={e.romanization} /></Fact> : null}
        {e.register ? <Fact name={v.register}>{t.lesson.register[e.register as keyof typeof t.lesson.register]}</Fact> : null}
        <Fact name={v.skills}>
          <ul>
            {e.facets.map((f) => (
              <li key={f.facet} className="flex justify-between gap-4">
                <span>{t.vocab.facet[f.facet]}</span>
                <span className={f.status === "known" ? "text-success" : "text-ink-muted"}>{t.writing.statuses[f.status]}</span>
              </li>
            ))}
          </ul>
        </Fact>
        <Fact name={v.nextReview}><NextReview iso={e.nextDueAt} /></Fact>
        {e.lesson ? <Fact name={v.lesson}><Link href={`/learn/${e.lesson.id}`} className={link}>{e.lesson.title}</Link></Fact> : null}
      </dl>
      {character ? <Link href="/writing" className={`${link} -mt-4 justify-self-start`}>{v.practiseWriting}</Link> : null}
    </div>
  );
}

function Fact({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-small text-ink-muted">{name}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/** Frases por aula, com a palavra sublinhada. */
function Sentences({ sentences, lang }: { sentences: LibrarySentence[]; lang: Lang }) {
  const { t } = useI18n();
  const { show } = useRomanization();
  const lessons = [...new Map(sentences.map((s) => [s.lesson.id, s.lesson])).values()];
  return (
    <>
      <h3 className="text-small text-ink-muted">{t.library.vocab.sentences}</h3>
      {lessons.map((lesson) => (
        <Fragment key={lesson.id}>
          <ul className="flex flex-col gap-3">
            {sentences.filter((s) => s.lesson.id === lesson.id).map((s) => (
              <li key={s.text} className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <p lang={lang} className="text-xl leading-relaxed">
                    {s.text.slice(0, s.start)}
                    <mark className="bg-transparent text-ink underline decoration-accent decoration-[3px] underline-offset-[6px]">{s.text.slice(s.start, s.end)}</mark>
                    {s.text.slice(s.end)}
                  </p>
                  {show && s.romanization ? <p className="text-small text-ink-muted">{s.romanization}</p> : null}
                  <p>{s.translation}</p>
                </div>
                <SoundIcon text={s.text} lang={lang} />
              </li>
            ))}
          </ul>
          <Link href={`/learn/${lesson.id}`} className="-mt-3 inline-flex min-h-11 items-center self-start text-small text-ai underline underline-offset-4">{lesson.title}</Link>
        </Fragment>
      ))}
    </>
  );
}

function Romanization({ text }: { text: string }) {
  const { show } = useRomanization();
  const { t } = useI18n();
  const [tapped, setTapped] = useState(false);
  if (show || tapped) return <span>{text}</span>;
  return <button type="button" onClick={() => setTapped(true)} className="min-h-11 text-ai underline underline-offset-4">{t.library.vocab.showRomanization}</button>;
}

const noop = () => () => {};

/** A data só faz sentido no futuro; vencida, vira "agora". Lida no navegador, como em <When>. */
function NextReview({ iso }: { iso: string }) {
  const { t } = useI18n();
  const due = useSyncExternalStore(noop, () => new Date(iso) <= new Date(), () => false);
  return due ? <span className="text-review">{t.library.vocab.dueNow}</span> : <When iso={iso} />;
}

function Empty({ tab, lang, next }: { tab: Tab; lang: Lang; next: NextWords | null }) {
  const { t, format } = useI18n();
  const v = t.library.vocab;
  return (
    <div className="flex max-w-xl flex-col items-start gap-4 py-4">
      <p>{tab === "words" ? v.emptyWords : v.emptyCharacters}</p>
      {tab === "words" && next ? (
        <div>
          <p className="text-ink-muted">{format(v.firstWords, { lesson: next.lesson })}</p>
          <ul lang={lang} className="mt-2 flex flex-wrap gap-x-8 gap-y-1 text-4xl leading-normal">
            {next.words.map((w) => <li key={w}>{w}</li>)}
          </ul>
        </div>
      ) : null}
      <Link href="/learn" className="inline-flex min-h-11 items-center rounded-[var(--radius-control)] bg-accent px-5 font-semibold text-on-accent hover:opacity-90">{t.library.openPath}</Link>
    </div>
  );
}
