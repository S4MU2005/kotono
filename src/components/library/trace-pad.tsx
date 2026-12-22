"use client";

import { Eraser, Undo2 } from "lucide-react";
import { useRef, useState, type PointerEvent } from "react";
import { useI18n } from "@/components/i18n/i18n-provider";
import { PAD_SIZE, strokePath, toPad, type Point } from "@/modules/library/strokes";

type Props = {
  text: string;
  lang: "ja" | "ko";
  /** Descrição da área. De memória, não pode conter o caractere. */
  label: string;
  /** "guide": claro, para escrever por cima; "model": forte, para comparar; "hidden": nem chega à página. */
  model: "guide" | "model" | "hidden";
};

/**
 * Folha de escrita. Em SVG, com os traços em unidades da folha: nitidez, tema e mudança de tamanho
 * saem de graça. Use `key={caractere}` para começar com a folha limpa. Não avalia o traço.
 */
export function TracePad({ text, lang, label, model }: Props) {
  const { t } = useI18n();
  const w = t.library.writing;
  const [strokes, setStrokes] = useState<Point[][]>([]);
  const active = useRef<number | null>(null);

  const pointsOf = (e: PointerEvent<SVGSVGElement>): Point[] => {
    const box = e.currentTarget.getBoundingClientRect();
    const events = e.nativeEvent.getCoalescedEvents?.() ?? [];
    return (events.length > 0 ? events : [e.nativeEvent]).map((p) => toPad(p.clientX, p.clientY, box));
  };
  const start = (e: PointerEvent<SVGSVGElement>) => {
    if (active.current !== null || !e.isPrimary || e.button !== 0) return;
    active.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    const first = toPad(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect());
    setStrokes((s) => [...s, [first]]);
  };
  const move = (e: PointerEvent<SVGSVGElement>) => {
    if (active.current !== e.pointerId) return;
    const points = pointsOf(e);
    setStrokes((s) => (s.length === 0 ? s : [...s.slice(0, -1), [...s[s.length - 1], ...points]]));
  };
  const end = (e: PointerEvent<SVGSVGElement>) => {
    if (active.current === e.pointerId) active.current = null;
  };

  const tool = "inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] px-3 text-small text-ink-muted hover:text-ink disabled:opacity-40";
  return (
    <div className="flex w-full flex-col">
      <div lang={lang} className="paper-card overflow-hidden rounded-[var(--radius-stage)]">
        <svg
          viewBox={`0 0 ${PAD_SIZE} ${PAD_SIZE}`}
          role="img"
          aria-label={label}
          data-testid="trace-pad"
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
          onLostPointerCapture={end}
          className="block aspect-square w-full cursor-crosshair touch-none text-ink select-none"
        >
          <g className="stroke-grid" fill="none" strokeWidth={0.5}>
            <rect x={6} y={6} width={88} height={88} />
            <path d="M50 6V94M6 50H94" strokeDasharray="2 1.6" />
          </g>
          {model !== "hidden" ? (
            <text
              aria-hidden
              x={50}
              y={50}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={Array.from(text).length > 1 ? 40 : 72}
              className={model === "guide" ? "fill-ink opacity-20" : "fill-ai opacity-70"}
            >
              {text}
            </text>
          ) : null}
          <g fill="none" stroke="currentColor" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
            {strokes.map((points, i) => (
              <path key={i} d={strokePath(points)} data-stroke />
            ))}
          </g>
        </svg>
      </div>
      <div className="flex">
        <button type="button" className={tool} disabled={strokes.length === 0} onClick={() => setStrokes((s) => s.slice(0, -1))}>
          <Undo2 aria-hidden className="size-4" /> {w.undo}
        </button>
        <button type="button" className={tool} disabled={strokes.length === 0} onClick={() => setStrokes([])}>
          <Eraser aria-hidden className="size-4" /> {w.clear}
        </button>
      </div>
    </div>
  );
}
