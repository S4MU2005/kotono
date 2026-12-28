"use client";
import { useState, useEffect, lazy, Suspense, useRef } from "react";
import { workshop } from "@/modules/i18n/messages/areas/workshop";
import { dueTranslations } from "@/modules/learning/translation";
import { Lab } from "./lab";
import {
  BookOpen,
  Headphones,
  Languages,
  ChevronRight,
  ArrowRight,
  Clock3,
  Volume2,
  Bookmark,
  ArrowLeft,
  PenLine,
} from "lucide-react";
import { LocalLink } from "@/components/nav/local-link";
import { practice } from "@/modules/i18n/messages/areas/practice";
import {
  topics,
  lessons,
  plan,
  queue,
  readDeck,
  resumePractice,
  resumeClock,
  nextPracticeLesson,
  keys,
  type Target,
  type Deck,
} from "@/modules/learning/practice";
import { createMemory, reviewMemory } from "@/modules/learning/memory";
import css from "./studio.module.css";
const Writer = lazy(() => import("./writer"));
import { snapshot, merge, type Notebook } from "@/modules/learning/notebook";
import { syncPractice } from "@/server/actions/practice";
function readBook(storage: string): Notebook {
  const raw = localStorage.getItem(storage);
  if (raw) return snapshot.parse(JSON.parse(raw));
  const legacy = "kotono:practice:1";
  if (storage !== legacy + ":guest")
    return { version: 2, cards: {}, marks: {} };
  return {
    version: 2,
    cards: readDeck(localStorage.getItem(legacy)),
    marks: Object.fromEntries(
      keys
        .filter((k) => localStorage.getItem(legacy + k) === "1")
        .map((k) => [k, { on: true, at: new Date(0).toISOString() }]),
    ),
  };
}
const grades = ["again", "hard", "good", "easy"] as const;
type Labels = typeof practice.pt;
function Timer({
  t,
  onSize,
  sessionKey,
}: {
  t: Labels;
  onSize: (n: number) => void;
  sessionKey?: string;
}) {
  const [minutes, setMinutes] = useState(60),
    [left, setLeft] = useState(3600),
    [end, setEnd] = useState(0);
  const [ready, readyToSave] = useState(false);
  useEffect(() => {
    const handle = setTimeout(() => {
      if (sessionKey) {
        try {
          const state = resumeClock(
            sessionStorage.getItem(sessionKey + ":clock"),
            Date.now(),
          );
          if (state) {
            setMinutes(state.minutes);
            setEnd(state.end);
            setLeft(state.left);
          }
        } catch {
          /* Private browsing can disable session storage. */
        }
      }
      readyToSave(true);
    }, 0);
    return () => clearTimeout(handle);
  }, [sessionKey]);
  useEffect(() => {
    if (!ready || !sessionKey) return;
    try {
      sessionStorage.setItem(
        sessionKey + ":clock",
        JSON.stringify({ date: new Date().toDateString(), minutes, left, end }),
      );
    } catch {
      /* The timer also works without storage. */
    }
  }, [minutes, left, end, ready, sessionKey]);
  useEffect(() => {
    if (!end) return;
    const id = setInterval(() => {
      const n = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(n);
      if (!n) setEnd(0);
    }, 500);
    return () => clearInterval(id);
  }, [end]);
  return (
    <div className={css.bar}>
      <select
        aria-label={t.session}
        disabled={!ready}
        value={minutes}
        onChange={(e) => {
          const m = Number(e.target.value);
          setMinutes(m);
          onSize(m);
          setLeft(m * 60);
          setEnd(0);
        }}
      >
        {[5, 25, 60].map((m) => (
          <option key={m} value={m}>
            {m} {t.minutes}
          </option>
        ))}
      </select>
      <time>
        <Clock3 size={16} />
        {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
      </time>
      <button
        onClick={() => {
          if (end) setEnd(0);
          else {
            if (!left) setLeft(minutes * 60);
            setEnd(Date.now() + (left || minutes * 60) * 1000);
          }
        }}
      >
        {end ? t.pause : left && left !== minutes * 60 ? t.resume : t.start}
      </button>
      {!left && <small>{t.rest}</small>}
    </div>
  );
}
export function Studio({
  locale,
  owner,
}: {
  locale: "pt" | "en";
  owner: string | null;
}) {
  const storage = "kotono:practice:1:" + (owner ?? "guest");
  const [mode, modeTo] = useState<number | null>(null);
  const [typed, typeAnswer] = useState("");
  const [goal, setGoal] = useState(18);
  const [count, countTo] = useState(0);
  const [status, setStatus] = useState("");
  const [hard, setHard] = useState<string[]>([]);
  const [summary, closeSession] = useState(false);
  const [syncing, syncState] = useState(false);
  const [difficult, difficulty] = useState(false);
  const cardRef = useRef<HTMLElement>(null);
  const w = workshop[locale];
  const [tab, choose] = useState(0);
  const [notes, setNotes] = useState<Record<string, string>>({});

  function schedule() {
    try {
      const book = readBook(storage);
      book.translations = {
        ...book.translations,
        [id]: new Date().toISOString(),
      };
      store(book);
    } catch {
      notify(t.error);
    }
  }
  function refresh(book: Notebook) {
    setNotes(book.translations ?? {});
    setDeck(book.cards);
    save(keys.filter((k) => book.marks[k]?.on));
  }
  function store(book: Notebook) {
    const valid = snapshot.parse(book);
    localStorage.setItem(storage, JSON.stringify(valid));
    refresh(valid);
  }

  const t = practice[locale];
  const [deck, setDeck] = useState<Deck>({}),
    [id, setId] = useState(keys[0]),
    [show, reveal] = useState(false),
    [translation, translate] = useState(false);
  const [now, clock] = useState(0),
    [msg, notify] = useState(""),
    [busy, wait] = useState(false),
    [saved, save] = useState<string[]>([]);
  const [kana, setKana] = useState("あ"),
    [repeat, replay] = useState(0);
  const [blocked, block] = useState(false);
  const lock = useRef(false);
  const checkpointKey = storage + ":session";
  const [loaded, setLoaded] = useState("");
  useEffect(() => {
    if (loaded !== checkpointKey || blocked) return;
    try {
      sessionStorage.setItem(
        checkpointKey,
        JSON.stringify({
          date: new Date().toDateString(),
          mode,
          id,
          goal,
          count,
          hard,
          summary,
          difficult,
        }),
      );
    } catch {
      /* Keep studying even if the checkpoint does not fit. */
    }
  }, [
    loaded,
    checkpointKey,
    blocked,
    mode,
    id,
    goal,
    count,
    hard,
    summary,
    difficult,
  ]);
  useEffect(() => {
    function load() {
      try {
        const book = readBook(storage);
        refresh(book);
        const cards = book.cards;
        const time = Date.now();
        clock(time);
        let state = null;
        try {
          state = resumePractice(
            sessionStorage.getItem(checkpointKey),
            time,
            cards,
          );
        } catch {
          /* Optional checkpoint. */
        }
        setLoaded(checkpointKey);
        block(false);
        modeTo(state?.mode ?? null);
        countTo(state?.count ?? 0);
        setGoal(state?.goal ?? 18);
        setHard(state?.hard ?? []);
        difficulty(state?.difficult ?? false);
        closeSession(state?.summary ?? false);
        setId(state?.id ?? plan(cards, time, null, 1)[0] ?? keys[0]);
        typeAnswer("");
        reveal(false);
        translate(false);
      } catch {
        block(true);
        notify(t.bad);
      }
    }
    const start = setTimeout(load, 0),
      timer = setInterval(() => clock(Date.now()), 15000);
    return () => {
      clearTimeout(start);
      clearInterval(timer);
      window.speechSynthesis?.cancel();
    };
  }, [t, storage, checkpointKey]);
  const lang = id.slice(0, 2) as Target;
  const topic = topics.find((v) => v.glyph === id.slice(2))!;
  const item = topic[lang],
    pending = queue(deck, now),
    due = deck[id]?.dueAt;
  const available = dueTranslations(notes, now);
  const part = lessons.findIndex((x) => x.ids.includes(id));
  const unit = lessons[part];
  const dueCount = pending.filter((k) => deck[k]).length;
  const scoped = plan(deck, now, mode, keys.length);
  const total = keys.filter((k) => deck[k]).length;
  const lessonKeys = mode === null ? keys : lessons[mode].ids;
  const later = lessonKeys
    .filter((k) => deck[k])
    .map((k) => Date.parse(deck[k].dueAt))
    .sort((a, b) => a - b)[0];
  function select(n: number | null, focus = false) {
    if (lock.current) return;
    choose(0);
    modeTo(n);
    countTo(0);
    setHard([]);
    closeSession(false);
    difficulty(false);
    change(
      plan(deck, now, n, 1)[0] ?? (n === null ? keys[0] : lessons[n].ids[0]),
    );
    if (focus) cardRef.current?.scrollIntoView({ block: "start" });
  }
  const nextLesson = nextPracticeLesson(deck, now, mode);
  function advanceLesson() {
    select(nextLesson ?? (scoped.length ? mode : null), true);
  }
  function startDifficult() {
    if (hard.length) change(hard[0], true);
  }
  function nextDifficult() {
    if (!difficult) return;
    const index = hard.indexOf(id);
    if (index >= 0 && index + 1 < hard.length) change(hard[index + 1], true);
    else {
      difficulty(false);
      closeSession(true);
      window.speechSynthesis?.cancel();
    }
    cardRef.current?.scrollIntoView({ block: "start" });
  }
  function change(k: string, review = false) {
    if (lock.current) return;
    window.speechSynthesis?.cancel();
    difficulty(review);
    setId(k);
    typeAnswer("");
    closeSession(false);
    reveal(false);
    translate(false);
    notify("");
  }
  function say(text: string, l: Target = lang, rate = 0.9) {
    const synth = window.speechSynthesis;
    if (!synth) {
      notify(t.missing);
      return;
    }
    synth.cancel();
    notify("");
    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = l === "ja" ? "ja-JP" : "zh-CN";
    speech.rate = rate;
    speech.onerror = (e) => {
      if (!["interrupted", "canceled"].includes(e.error)) notify(t.missing);
    };
    synth.speak(speech);
  }
  async function rate(index: number) {
    if (blocked || lock.current || difficult) return;
    wait(true);
    lock.current = true;
    try {
      const time = new Date(),
        book = readBook(storage),
        current = book.cards;
      if (current[id] && Date.parse(current[id].dueAt) > time.getTime()) {
        setDeck(current);
        clock(+time);
        return;
      }
      const { card } = await reviewMemory(
        current[id] ?? (await createMemory(time)),
        grades[index],
        time,
      );
      // Re-read after the asynchronous FSRS calculation: another tab may
      // have changed bookmarks, merged a backup, or rated this same item.
      const updated = readBook(storage);
      if (
        updated.cards[id]?.reps !== current[id]?.reps ||
        updated.cards[id]?.lastReviewAt !== current[id]?.lastReviewAt
      ) {
        refresh(updated);
        clock(+time);
        return;
      }
      const next = { ...updated.cards, [id]: card };
      store({ ...updated, cards: next });
      clock(+time);
      const misses =
        index < 2
          ? Array.from(new Set([...hard, id]))
          : hard.filter((k) => k !== id);
      setHard(misses);
      countTo(count + 1);
      lock.current = false;
      const following = plan(next, +time, mode, 1)[0];
      change(following ?? id);
      if (!following || count + 1 >= goal) closeSession(true);
      cardRef.current?.scrollIntoView({ block: "start" });
    } catch {
      notify(t.error);
    } finally {
      lock.current = false;
      wait(false);
    }
  }
  function bookmark() {
    try {
      const book = readBook(storage);
      book.marks[id] = {
        on: !book.marks[id]?.on,
        at: new Date().toISOString(),
      };
      store(book);
    } catch {
      notify(t.error);
    }
  }
  async function sync() {
    if (!owner || syncing || blocked || lock.current) return;
    syncState(true);
    try {
      const book = await syncPractice({ owner, book: readBook(storage) });
      if (!book) throw Error();
      store(merge(readBook(storage), book));
      setStatus(t.synced);
    } catch {
      setStatus(t.syncFail);
    } finally {
      syncState(false);
    }
  }
  function download() {
    try {
      const link = document.createElement("a");
      link.href = URL.createObjectURL(
        new Blob([JSON.stringify(readBook(storage))], {
          type: "application/json",
        }),
      );
      link.download = "kotono.json";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1500);
    } catch {
      setStatus(t.error);
    }
  }
  async function restore(file?: File) {
    if (!file || blocked || lock.current) return;
    try {
      if (file.size > 100000) throw Error();
      const book = snapshot.parse(JSON.parse(await file.text()));
      store(merge(readBook(storage), book));
      setStatus(t.restored);
    } catch {
      setStatus(t.invalid);
    }
  }
  if (loaded !== checkpointKey && !blocked)
    return (
      <main className={css.studio} aria-busy="true">
        {t.loading}
      </main>
    );
  const same = [item.word, ...item.reading.split(" · ")].some(
    (x) =>
      x.normalize("NFKC").toLowerCase() ===
      typed.trim().normalize("NFKC").toLowerCase(),
  );
  return (
    <main className={css.studio}>
      <header className={css.bar}>
        <div className={css.brand}>
          <div className={css.bird} /> <strong>Kotono</strong>
        </div>
        <LocalLink href="/dashboard">
          <ArrowLeft size={16} /> {t.back}
        </LocalLink>
        <Timer
          sessionKey={storage}
          key={storage}
          t={t}
          onSize={(m) => {
            setGoal(m === 5 ? 2 : m === 25 ? 6 : 18);
            select(mode);
          }}
        />
      </header>
      <div className={css.hero}>
        <div>
          <small>
            {t.unit} {String(part + 1).padStart(2, "0")} / 07　·　{w.join}
          </small>
          <h1>{unit[locale]}</h1>
          <div className={css.steps}>
            {unit.ids.map((k) => (
              <i key={k} data-done={!!deck[k]} />
            ))}
            <span>
              {unit.ids.filter((k) => deck[k]).length} / 6 {w.cards}
            </span>
          </div>
        </div>
      </div>
      <div className={css.plan}>
        <select
          aria-label={t.unit}
          value={mode ?? -1}
          onChange={(e) =>
            select(e.target.value === "-1" ? null : Number(e.target.value))
          }
        >
          <option value={-1}>{t.all}</option>
          {lessons.map((l, i) => (
            <option key={l.glyphs} value={i}>
              {i + 1}. {l[locale]} ({l.ids.filter((k) => deck[k]).length}/6)
            </option>
          ))}
        </select>
        <span>
          {w.target}{" "}
          <b>
            {count}/{goal}
          </b>
        </span>
        {available.length > 0 && (
          <button
            onClick={() => {
              modeTo(null);
              change(available[0]);
              choose(2);
            }}
          >
            {w.ready} ({available.length})
          </button>
        )}
        {owner && (
          <button disabled={syncing || blocked} onClick={sync}>
            {syncing ? t.loading : t.sync}
          </button>
        )}
      </div>
      <div role="status">{status}</div>
      <div className={css.grid}>
        <section ref={cardRef} className={css.paper}>
          {summary ? (
            <div className={css.finish}>
              <div className={css.bird} />
              <h2>{t.summary}</h2>
              <p>
                {count} {t.progress} · {hard.length}{" "}
                {t.difficulty.toLowerCase()}
              </p>
              {later && later > now ? (
                <p>
                  {t.next} ·{" "}
                  {new Date(later).toLocaleString(
                    locale === "pt" ? "pt-BR" : "en",
                  )}
                </p>
              ) : null}
              {hard.length > 0 && (
                <button onClick={startDifficult}>{t.recover}</button>
              )}
              <button className={css.primary} onClick={advanceLesson}>
                {nextLesson !== null ? t.nextStep : t.continueLabel}
              </button>
            </div>
          ) : (
            <>
              <nav aria-label={w.mode} className={css.modes}>
                {[w.words, w.shadow, w.translate].map((title, i) => {
                  const Icon = [BookOpen, Headphones, Languages][i];
                  return (
                    <button
                      key={i}
                      aria-pressed={tab === i}
                      onClick={() => {
                        window.speechSynthesis?.cancel();
                        choose(i);
                      }}
                    >
                      <Icon size={17} />
                      {title}
                    </button>
                  );
                })}
              </nav>
              {difficult && <p>{t.focus}</p>}
              <div className={css.langs}>
                {(["ja", "zh"] as const).map((l) => (
                  <button
                    key={l}
                    aria-pressed={lang === l}
                    onClick={() => {
                      if (l !== lang) change(l + topic.glyph);
                    }}
                  >
                    {t[l]}
                  </button>
                ))}
              </div>
              {tab !== 0 ? (
                <Lab
                  key={id + tab}
                  locale={locale}
                  shadow={tab === 1}
                  lang={lang}
                  line={item.line}
                  reading={
                    lang === "ja"
                      ? topic.lines.slice(0, 2).join(" · ")
                      : topic.lines[2]
                  }
                  meaning={locale === "pt" ? topic.ptLine : topic.enLine}
                  say={(speed) => say(item.line, lang, speed)}
                  at={notes[id]}
                  now={now}
                  schedule={schedule}
                  next={() => {
                    const list = unit.ids.filter((k) => k.startsWith(lang));
                    change(
                      list[(list.indexOf(id) + 1) % list.length],
                      difficult,
                    );
                  }}
                />
              ) : (
                <>
                  <div aria-live="polite" className={css.prompt}>
                    <p>
                      {t.hint} <strong>“{topic[locale]}”</strong>?
                    </p>
                    {show ? (
                      <>
                        <strong className={css.glyph} lang={lang}>
                          {item.word}
                        </strong>
                        <p>{item.reading}</p>
                        {typed.trim() && (
                          <small>
                            {typed} · {same ? t.match : t.diff}
                          </small>
                        )}
                      </>
                    ) : (
                      <label className={css.answer}>
                        {w.label}
                        <input
                          aria-label={t.ask}
                          placeholder={t.ask}
                          className={css.input}
                          value={typed}
                          onChange={(e) => typeAnswer(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.nativeEvent.isComposing)
                              reveal(true);
                          }}
                          autoComplete="off"
                          autoCapitalize="none"
                          spellCheck={false}
                        />
                      </label>
                    )}
                  </div>
                  <div className={css.actions}>
                    <button
                      className={css.primary}
                      onClick={() => {
                        reveal(!show);
                        typeAnswer(show ? "" : typed);
                      }}
                    >
                      {show ? t.hide : t.show}
                      <ArrowRight size={17} />
                    </button>
                    <button onClick={() => say(item.word)}>
                      <Volume2 size={18} />
                      {show ? w.sound : t.listen}
                    </button>
                  </div>
                  {show && (
                    <>
                      <div className={css.example}>
                        <small>{t.phrase}</small>
                        <h2 lang={lang}>{item.line}</h2>
                        {lang === "ja" ? (
                          <>
                            <p lang="ja">{topic.lines[0]}</p>
                            <p lang="ja-Latn">{topic.lines[1]}</p>
                          </>
                        ) : (
                          <p lang="zh-Latn">{topic.lines[2]}</p>
                        )}
                        <button onClick={() => say(item.line)}>
                          <Volume2 size={16} />
                          {t.sound}
                        </button>
                        <button onClick={() => say(item.line, lang, 0.65)}>
                          {t.slow}
                        </button>
                        <button
                          onClick={bookmark}
                          aria-pressed={saved.includes(id)}
                        >
                          <Bookmark size={15} />
                          {saved.includes(id) ? t.saved : t.save}
                        </button>
                        <div>
                          {translation ? (
                            <p>
                              {locale === "pt" ? topic.ptLine : topic.enLine}
                            </p>
                          ) : (
                            <button onClick={() => translate(true)}>
                              {t.reveal}
                            </button>
                          )}
                        </div>
                      </div>
                      <p>
                        {t.compare} · <span lang="ja">{topic.ja.word}</span> /{" "}
                        <span lang="zh-Hans">{topic.zh.word}</span> /{" "}
                        <span lang="ko">{topic.ko}</span>
                      </p>
                      {!difficult &&
                        (pending.includes(id) ? (
                          <fieldset disabled={busy || blocked || !now}>
                            <legend>{t.rate}</legend>
                            {t.grades.map((g, i) => (
                              <button key={g} onClick={() => rate(i)}>
                                {g}
                              </button>
                            ))}
                          </fieldset>
                        ) : (
                          <p>
                            {t.next} ·{" "}
                            {new Date(due).toLocaleString(
                              locale === "pt" ? "pt-BR" : "en",
                            )}
                          </p>
                        ))}
                      <details>
                        <summary>
                          <PenLine size={18} /> {t.write}
                        </summary>
                        {lang === "zh" ? (
                          <Suspense fallback={t.loading}>
                            <Writer key={id} word={item.word} t={t} />
                          </Suspense>
                        ) : (
                          <>
                            <div
                              role="img"
                              aria-label={topic.glyph}
                              className={css.stroke}
                              style={{
                                backgroundImage:
                                  "url(/practice/" +
                                  topic.glyph.codePointAt(0) +
                                  ".svg)",
                              }}
                            />
                            {topic.glyph === "友" && (
                              <div
                                role="img"
                                aria-label="達"
                                className={css.stroke}
                                style={{
                                  backgroundImage: "url(/practice/36948.svg)",
                                }}
                              />
                            )}
                            <p>{t.copy}</p>
                          </>
                        )}
                      </details>
                    </>
                  )}
                </>
              )}
              <p role="status">{blocked ? t.bad : msg}</p>
              {now > 0 && !scoped.length && (
                <p>{mode === null ? t.finish : t.lessonDone}</p>
              )}
              {tab === 0 &&
                !difficult &&
                scoped.length > 0 &&
                !scoped.includes(id) && (
                  <button onClick={() => change(scoped[0])}>{t.review}</button>
                )}
              {difficult && (
                <button onClick={nextDifficult}>{t.continueLabel}</button>
              )}
            </>
          )}
          {!summary && tab === 0 && (
            <div className={css.mission}>
              <strong>{w.lesson}</strong>
              <p>
                {!show ? t.intro : locale === "pt" ? unit.ptTask : unit.enTask}
              </p>
              {show && tab === 0 && lang === "zh" && (
                <p>
                  <b lang="zh-Latn">{unit.sounds}</b> ·{" "}
                  {locale === "pt" ? unit.ptHint : unit.enHint}
                </p>
              )}
            </div>
          )}
        </section>
        <aside>
          <div className={css.path}>
            <h2>{w.course}</h2>
            <p>
              {total} / {keys.length} {t.progress}
            </p>
            <progress aria-label={w.progress} value={total} max={keys.length} />
            {lessons.map((l, i) => (
              <button
                key={i}
                aria-pressed={i === part}
                onClick={() => select(i, true)}
              >
                <span>{String(i + 1).padStart(2, "0")}</span>
                {l[locale]}
                <small>{l.ids.filter((k) => deck[k]).length}/6</small>
                <ChevronRight size={15} />
              </button>
            ))}
            <p>
              {dueCount} {t.remain}
            </p>
          </div>
          <h2>{t.list}</h2>
          {topics
            .filter((row) => unit.glyphs.includes(row.glyph))
            .map((row) => (
              <button
                key={row.glyph}
                aria-pressed={row === topic}
                onClick={() => change(lang + row.glyph)}
              >
                {row[locale]}
                <span>
                  {["ja", "zh"].filter((l) => deck[l + row.glyph]).length}/2
                </span>
              </button>
            ))}
          {saved.length > 0 && (
            <>
              <h2>{t.phrases}</h2>
              {saved.map((k) => (
                <button
                  key={k}
                  lang={k.slice(0, 2)}
                  onClick={() => {
                    choose(0);
                    modeTo(null);
                    change(k);
                    reveal(true);
                  }}
                >
                  {
                    topics.find((v) => v.glyph === k.slice(2))![
                      k.slice(0, 2) as Target
                    ].line
                  }
                </button>
              ))}
            </>
          )}
          <h2>{t.kana}</h2>
          {Array.from("あいうえお").map((k) => (
            <button
              lang="ja"
              aria-pressed={k === kana}
              key={k}
              onClick={() => {
                setKana(k);
                replay(repeat + 1);
                say(k, "ja");
              }}
            >
              {k}
            </button>
          ))}
          <div
            role="img"
            aria-label={kana}
            className={css.stroke}
            style={{
              backgroundImage:
                "url(/practice/" +
                kana.codePointAt(0) +
                ".svg?r=" +
                repeat +
                ")",
            }}
          />
          <button onClick={() => replay(repeat + 1)}>{t.again}</button>
        </aside>
      </div>
      <footer>
        <h2>{t.backup}</h2>
        <p>
          {t.explain} {w.privacy}
        </p>
        <button onClick={download}>{t.dump}</button>
        <label className={css.upload}>
          {t.restore}
          <input
            type="file"
            accept=".json"
            disabled={blocked}
            onChange={(e) => {
              void restore(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>
        <div role="status">{status}</div>
        {owner ? t.own : t.local} {t.note}
        <br />
        <a href="https://kanjivg.tagaini.net/">
          KanjiVG © Ulrich Apel · CC BY-SA 3.0
        </a>{" "}
        ·{" "}
        <a href="https://github.com/parsimonhi/animCJK">
          AnimCJK © FM-SH · LGPL 3
        </a>{" "}
        ·{" "}
        <a href="https://github.com/chanind/hanzi-writer-data">
          Hanzi Writer Data · Arphic
        </a>
      </footer>
    </main>
  );
}
