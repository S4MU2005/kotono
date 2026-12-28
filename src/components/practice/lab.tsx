import { useEffect, useRef, useState } from "react";
import { Mic, Square, Volume2, ArrowRight } from "lucide-react";
import { workshop } from "@/modules/i18n/messages/areas/workshop";
import { comparable, waitMs } from "@/modules/learning/translation";
import type { Target } from "@/modules/learning/practice";
import css from "./studio.module.css";
type Labels = typeof workshop.pt;
function Recorder({ w }: { w: Labels }) {
  const [state, set] = useState<"idle" | "asking" | "recording" | "error">(
    "idle",
  );
  const [clip, url] = useState("");
  const active = useRef<MediaRecorder | null>(null);
  const current = useRef(0);
  const end = useRef<number | undefined>(undefined);
  useEffect(
    () => () => {
      current.current++;
      clearTimeout(end.current);
      const r = active.current;
      if (r) {
        r.onstop = null;
        if (r.state !== "inactive") r.stop();
        r.stream.getTracks().forEach((t) => t.stop());
      }
    },
    [],
  );
  useEffect(
    () => () => {
      if (clip) URL.revokeObjectURL(clip);
    },
    [clip],
  );
  async function start() {
    const run = ++current.current;
    let input: MediaStream | undefined;
    try {
      set("asking");
      url("");
      input = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (current.current !== run) {
        input.getTracks().forEach((t) => t.stop());
        return;
      }
      const r = new MediaRecorder(input);
      active.current = r;
      const chunks: Blob[] = [];
      r.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      r.onstop = () => {
        clearTimeout(end.current);
        r.stream.getTracks().forEach((t) => t.stop());
        if (current.current !== run) return;
        active.current = null;
        if (!chunks.length) {
          set("error");
          return;
        }
        url(
          URL.createObjectURL(
            new Blob(chunks, { type: r.mimeType || chunks[0].type }),
          ),
        );
        set("idle");
      };
      r.start();
      set("recording");
      end.current = window.setTimeout(() => {
        if (r.state !== "inactive") r.stop();
      }, 30000);
    } catch {
      input?.getTracks().forEach((t) => t.stop());
      if (current.current === run) set("error");
    }
  }
  return (
    <div className={css.rec}>
      {state === "recording" ? (
        <button
          onClick={() => {
            if (active.current?.state === "recording") active.current.stop();
          }}
        >
          <Square size={15} />
          {w.stop}
        </button>
      ) : (
        <button disabled={state === "asking"} onClick={start}>
          <Mic size={18} />
          {w.record}
        </button>
      )}
      <p role="status">
        {state === "error"
          ? w.missing
          : state === "recording"
            ? w.recording
            : clip
              ? w.review
              : w.private}
      </p>
      {clip && <audio controls src={clip} />}
    </div>
  );
}
export function Lab({
  locale,
  lang,
  line,
  reading,
  meaning,
  shadow,
  say,
  at,
  now,
  schedule,
  next,
}: {
  locale: "pt" | "en";
  lang: Target;
  line: string;
  reading: string;
  meaning: string;
  shadow: boolean;
  say: (speed: number) => void;
  at?: string;
  now: number;
  schedule: () => void;
  next: () => void;
}) {
  const w = workshop[locale],
    [open, toggle] = useState(false),
    [text, write] = useState(""),
    [early, practice] = useState(false);
  const due = at ? Date.parse(at) + waitMs : 0;
  const reverse = early || (!!due && now >= due);
  const reference = reverse ? line : meaning;
  const original = (
    <>
      <h2 lang={lang}>{line}</h2>
      <p>{reading}</p>
    </>
  );
  const audio = (
    <div>
      <button className={css.primary} onClick={() => say(1)}>
        <Volume2 size={18} />
        {w.play}
      </button>
      <button onClick={() => say(0.65)}>{w.slow}</button>
    </div>
  );
  return (
    <div className={css.lab}>
      {shadow ? (
        <>
          <h2>{w.listen}</h2>
          <p>{w.rhythm}</p>
          {audio}
          <button onClick={() => toggle(!open)} aria-expanded={open}>
            {open ? w.mask : w.reveal}
          </button>
          {open && (
            <div className={css.example}>
              {original}
              <p>{meaning}</p>
            </div>
          )}
          <Recorder w={w} />
        </>
      ) : due > now && !early ? (
        <>
          <h2>{w.scheduled}</h2>
          <p>
            {new Date(due).toLocaleString(locale === "pt" ? "pt-BR" : "en")}
          </p>
          <button onClick={() => practice(true)}>{w.try}</button>
        </>
      ) : (
        <>
          <p>{reverse ? w.second : w.first}</p>
          {reverse ? <h2>{meaning}</h2> : original}
          <label>
            {w.your}
            <textarea
              className={css.input}
              placeholder={w.typed}
              value={text}
              onChange={(e) => write(e.target.value)}
              rows={2}
            />
          </label>
          {!open ? (
            <button className={css.primary} onClick={() => toggle(true)}>
              {w.example}
            </button>
          ) : (
            <div className={css.example}>
              {reverse ? original : <h2>{meaning}</h2>}
              {text.trim() && (
                <p>
                  {comparable(reference) === comparable(text)
                    ? w.match
                    : w.difference}
                </p>
              )}
              {audio}
              <button
                onClick={() => {
                  schedule();
                  practice(false);
                  toggle(false);
                  write("");
                }}
              >
                {reverse ? w.once : w.schedule}
              </button>
            </div>
          )}
        </>
      )}
      <button onClick={next}>
        {w.next}
        <ArrowRight size={16} />
      </button>
    </div>
  );
}
