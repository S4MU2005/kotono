"use client";
import { useState, useEffect, lazy, Suspense, useRef } from "react";
import { Volume2, Bookmark, ArrowLeft, PenLine } from "lucide-react";
import { LocalLink } from "@/components/nav/local-link";
import { practice } from "@/modules/i18n/messages/areas/practice";
import {
  topics,
  lessons,
  plan,
  queue,
  readDeck,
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
function Timer({ t, onSize }: { t: Labels; onSize: (n: number) => void }) {
  const [minutes, setMinutes] = useState(60),
    [left, setLeft] = useState(3600),
    [end, setEnd] = useState(0);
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
  function refresh(book: Notebook) {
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
  useEffect(() => {
    function load() {
      try {
        const book = readBook(storage);
        refresh(book);
        const cards = book.cards;
        const time = Date.now();
        clock(time);
        setId(plan(cards, time, null, 1)[0] ?? keys[0]);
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
  }, [t, storage]);
  const lang = id.slice(0, 2) as Target;
  const topic = topics.find((v) => v.glyph === id.slice(2))!;
  const item = topic[lang],
    pending = queue(deck, now),
    due = deck[id]?.dueAt;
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
  function change(k: string) {
    if (lock.current) return;
    window.speechSynthesis?.cancel();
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
    if (blocked || lock.current) return;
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
      const next = { ...current, [id]: card };
      store({ ...book, cards: next });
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
    if (!owner || syncing || blocked) return;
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
    if (!file || blocked) return;
    try {
      if (file.size > 100000) throw Error();
      const book = snapshot.parse(JSON.parse(await file.text()));
      store(merge(readBook(storage), book));
      setStatus(t.restored);
    } catch {
      setStatus(t.invalid);
    }
  }
  const same = [item.word, ...item.reading.split(" · ")].some(
    (x) =>
      x.normalize("NFKC").toLowerCase() ===
      typed.trim().normalize("NFKC").toLowerCase(),
  );
  return (
    <main className={css.studio}>
      <header className={css.bar}>
        <LocalLink href="/dashboard">
          <ArrowLeft size={16} /> {t.back}
        </LocalLink>
        <Timer
          t={t}
          onSize={(m) => {
            setGoal(m === 5 ? 2 : m === 25 ? 6 : 18);
            select(mode);
          }}
        />
      </header>
      <div className={css.hero}>
        <div>
          <small> KOTONO　/　日本語　+　中文</small>
          <h1>{t.title}</h1>
          <p>
            {total} / {keys.length} {t.progress} · {dueCount} {t.remain}
          </p>
          <progress value={total} max={keys.length} />
        </div>
        <div className={css.bird} aria-hidden="true" />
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
          {t.target} · {count}/{goal}
        </span>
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
                <button
                  onClick={() => {
                    difficulty(true);
                    change(hard[0]);
                  }}
                >
                  {t.recover}
                </button>
              )}
              <button
                className={css.primary}
                onClick={() =>
                  select(mode !== null && mode < 6 ? mode + 1 : null)
                }
              >
                {mode !== null && mode < 6 ? t.nextStep : t.continueLabel}
              </button>
            </div>
          ) : (
            <>
              <div className={css.mission}>
                <small>
                  {t.unit} {part + 1} / 7
                </small>
                <h2>{unit[locale]}</h2>
                <p>{locale === "pt" ? unit.ptTask : unit.enTask}</p>
                {show && lang === "zh" && (
                  <p>
                    <b lang="zh-Latn">{unit.sounds}</b> ·{" "}
                    {locale === "pt" ? unit.ptHint : unit.enHint}
                  </p>
                )}
              </div>
              {difficult && <p>{t.focus}</p>}
              <div className={css.bar}>
                {(["ja", "zh"] as const).map((l) => (
                  <button
                    key={l}
                    aria-pressed={lang === l}
                    onClick={() => change(l + topic.glyph)}
                  >
                    {t[l]}
                  </button>
                ))}
                <small>
                  {scoped.length} {t.ready}
                </small>
              </div>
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
                )}
              </div>
              <button className={css.primary} onClick={() => reveal(!show)}>
                {show ? t.hide : t.show}
              </button>
              <button onClick={() => say(item.word)}>
                <Volume2 size={18} />
                {show ? t.sound : t.listen}
              </button>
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
                        <p>{locale === "pt" ? topic.ptLine : topic.enLine}</p>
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
                  {pending.includes(id) ? (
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
                  )}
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
              <p role="status">{blocked ? t.bad : msg}</p>
              {now > 0 && !scoped.length && (
                <p>{mode === null ? t.finish : t.lessonDone}</p>
              )}
              {scoped.length > 0 && !scoped.includes(id) && (
                <button onClick={() => change(scoped[0])}>{t.review}</button>
              )}
              {difficult && (
                <button
                  onClick={() => {
                    const k = hard[hard.indexOf(id) + 1];
                    if (k) change(k);
                    else select(mode);
                  }}
                >
                  {t.continueLabel}
                </button>
              )}
            </>
          )}
        </section>
        <aside>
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
          <h2>{t.unit}</h2>
          {lessons.map((l, i) => (
            <button
              key={i}
              aria-pressed={i === part}
              onClick={() => select(i, true)}
            >
              {i + 1}. {l[locale]}
              <span>{l.ids.filter((k) => deck[k]).length}/6</span>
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
        <p>{t.explain}</p>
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
