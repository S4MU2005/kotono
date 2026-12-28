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

import shape31859 from "hanzi-writer-data/米.json";
import shape40060 from "hanzi-writer-data/鱼.json";
import shape32905 from "hanzi-writer-data/肉.json";
import shape32440 from "hanzi-writer-data/纸.json";
import shape23383 from "hanzi-writer-data/字.json";
import shape28779 from "hanzi-writer-data/火.json";
import shape36710 from "hanzi-writer-data/车.json";
import shape31449 from "hanzi-writer-data/站.json";
import shape27773 from "hanzi-writer-data/汽.json";
import shape36335 from "hanzi-writer-data/路.json";
import shape26379 from "hanzi-writer-data/朋.json";
import shape21451 from "hanzi-writer-data/友.json";
import shape22920 from "hanzi-writer-data/妈.json";
import shape27827 from "hanzi-writer-data/河.json";
import shape33457 from "hanzi-writer-data/花.json";
import shape26143 from "hanzi-writer-data/星.json";
import shape26089 from "hanzi-writer-data/早.json";
import shape19978 from "hanzi-writer-data/上.json";
const shapes: Record<string, CharacterJson> = {
  米: shape31859,
  鱼: shape40060,
  肉: shape32905,
  纸: shape32440,
  字: shape23383,
  火: shape28779,
  车: shape36710,
  站: shape31449,
  汽: shape27773,
  路: shape36335,
  朋: shape26379,
  友: shape21451,
  妈: shape22920,
  河: shape27827,
  花: shape33457,
  星: shape26143,
  早: shape26089,
  上: shape19978,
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
        Array.from(new Set(word)).map((c) => (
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
