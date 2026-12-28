"use client";
import { useState, useEffect, lazy, Suspense, useRef } from "react";
import { Volume2, Bookmark, ArrowLeft, PenLine } from "lucide-react";
import { LocalLink } from "@/components/nav/local-link";
import { practice } from "@/modules/i18n/messages/areas/practice";
import {
  topics,
  queue,
  readDeck,
  keys,
  type Target,
  type Deck,
} from "@/modules/learning/practice";
import { createMemory, reviewMemory } from "@/modules/learning/memory";
import css from "./studio.module.css";
const Writer = lazy(() => import("./writer"));
const storage = "kotono:practice:1";
const grades = ["again", "hard", "good", "easy"] as const;
type Labels = typeof practice.pt;
function Timer({ t }: { t: Labels }) {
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
export function Studio({ locale }: { locale: "pt" | "en" }) {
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
        const cards = readDeck(localStorage.getItem(storage));
        setDeck(cards);
        save(keys.filter((k) => localStorage.getItem(storage + k) === "1"));
        const time = Date.now();
        clock(time);
        setId(queue(cards, time)[0] ?? keys[0]);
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
  }, [t]);
  const lang = id.slice(0, 2) as Target;
  const topic = topics.find((v) => v.glyph === id.slice(2))!;
  const item = topic[lang],
    pending = queue(deck, now),
    due = deck[id]?.dueAt;
  function change(k: string) {
    if (lock.current) return;
    window.speechSynthesis?.cancel();
    setId(k);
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
        current = readDeck(localStorage.getItem(storage));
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
      localStorage.setItem(storage, JSON.stringify(next));
      setDeck(next);
      lock.current = false;
      change(queue(next, +time)[0] ?? id);
    } catch {
      notify(t.error);
    } finally {
      lock.current = false;
      wait(false);
    }
  }
  function bookmark() {
    const list = saved.includes(id)
      ? saved.filter((k) => k !== id)
      : [...saved, id];
    try {
      localStorage.setItem(storage + id, list.includes(id) ? "1" : "0");
      save(list);
    } catch {
      notify(t.error);
    }
  }
  return (
    <main className={css.studio}>
      <header className={css.bar}>
        <LocalLink href="/dashboard">
          <ArrowLeft size={16} /> {t.back}
        </LocalLink>
        <Timer t={t} />
      </header>
      <h1>{t.title}</h1>
      <p>{t.intro}</p>
      <div className={css.grid}>
        <section className={css.paper}>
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
              {pending.length} {t.ready}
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
              </>
            ) : (
              <div className={css.blank}>?</div>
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
                <button onClick={() => say(item.line)}>
                  <Volume2 size={16} />
                  {t.sound}
                </button>
                <button onClick={() => say(item.line, lang, 0.65)}>
                  {t.slow}
                </button>
                <button onClick={bookmark} aria-pressed={saved.includes(id)}>
                  <Bookmark size={15} />
                  {saved.includes(id) ? t.saved : t.save}
                </button>
                <div>
                  {translation ? (
                    <p>{locale === "pt" ? topic.ptLine : topic.enLine}</p>
                  ) : (
                    <button onClick={() => translate(true)}>{t.reveal}</button>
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
                    <p>{t.copy}</p>
                  </>
                )}
              </details>
            </>
          )}
          <p role="status">{blocked ? t.bad : msg}</p>
          {now > 0 && !pending.length && <p>{t.finish}</p>}
          {pending.length > 0 && !pending.includes(id) && (
            <button onClick={() => change(pending[0])}>{t.review}</button>
          )}
        </section>
        <aside>
          <h2>{t.list}</h2>
          {topics.map((row) => (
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
        {t.local} {t.note}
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
