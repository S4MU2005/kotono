import { useEffect, useRef, useState } from "react";
import HanziWriter, { type CharacterJson } from "hanzi-writer";
import water from "hanzi-writer-data/水.json";
import tea from "hanzi-writer-data/茶.json";
import book from "hanzi-writer-data/书.json";
import mountain from "hanzi-writer-data/山.json";
import person from "hanzi-writer-data/人.json";
import moon from "hanzi-writer-data/月.json";
import light from "hanzi-writer-data/亮.json";
import sky from "hanzi-writer-data/天.json";
import { practice } from "@/modules/i18n/messages/areas/practice";

const shapes: Record<string, CharacterJson> = {
  水: water,
  茶: tea,
  书: book,
  山: mountain,
  人: person,
  月: moon,
  亮: light,
  天: sky,
};
export default function Writer({
  word,
  t,
}: {
  word: string;
  t: typeof practice.pt;
}) {
  const [char, setChar] = useState(word[0]);
  const [msg, setMsg] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const pen = useRef<HanziWriter | null>(null);
  useEffect(() => {
    const root = box.current!;
    const controller = new AbortController();
    // 3.7.3 binds two document listeners with no disposal API. Scope them to this mount.
    class Pen extends HanziWriter {
      override _setupListeners() {
        this.target.addPointerEndListener = (fn) => {
          for (const event of ["mouseup", "touchend"])
            document.addEventListener(event, fn, { signal: controller.signal });
        };
        super._setupListeners();
      }
    }
    const writer = new Pen(root, {
      width: 202,
      height: 202,
      padding: 12,
      strokeColor: "#243b64",
      highlightColor: "#ba4939",
      outlineColor: "#d7d7c9",
      charDataLoader: (c) => shapes[c],
    });
    pen.current = writer;
    writer.setCharacter(char).catch(() => {
      if (!controller.signal.aborted) setMsg(t.failed);
    });
    return () => {
      controller.abort();
      writer.cancelQuiz();
      writer._renderState?.cancelAll();
      pen.current = null;
      root.replaceChildren();
    };
  }, [char, t]);
  return (
    <div>
      {word.length > 1 &&
        [...word].map((c) => (
          <button
            key={c}
            lang="zh-Hans"
            aria-pressed={char === c}
            onClick={() => {
              setMsg("");
              setChar(c);
            }}
          >
            {c}
          </button>
        ))}
      <div
        ref={box}
        style={{
          background: "#fffdf8",
          width: 202,
          margin: "12px auto",
          touchAction: "none",
        }}
      />
      <button
        onClick={() => {
          setMsg("");
          pen.current?.cancelQuiz();
          void pen.current?.animateCharacter();
        }}
      >
        {t.play}
      </button>
      <button
        onClick={() => {
          setMsg("");
          void pen.current?.quiz({ onComplete: () => setMsg(t.done) });
        }}
      >
        {t.draw}
      </button>
      <p role="status">{msg}</p>
    </div>
  );
}
