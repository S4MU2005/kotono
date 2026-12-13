"use client";

import { useRef, useState } from "react";
import { AudioButton } from "@/components/learning/audio-button";
import { CharacterStage } from "@/components/learning/character-stage";
import { Button } from "@/components/ui/button";
import { useRomanization } from "@/components/learning/use-romanization";
import type { LearningItem, LessonBlock } from "@/modules/content/schema";

type Lang = "ja" | "ko";
const REGISTER: Record<string, string> = { polite: "educado", casual: "casual", formal: "formal", honorific: "honorífico" };

export function CharacterIntro({ items, lang }: { items: LearningItem[]; lang: Lang }) {
  return (
    <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
      {items.map((item) => (
        <div key={item.id} className="flex flex-col items-center gap-3">
          <CharacterStage text={item.text} lang={lang} reading={item.romanization} size="sm" />
          <AudioButton text={item.text} lang={lang} />
          {item.mnemonic ? <p className="max-w-xs text-center text-small text-ink-muted">{item.mnemonic["pt-BR"]}</p> : null}
        </div>
      ))}
    </div>
  );
}

export function VocabIntro({ items, lang }: { items: LearningItem[]; lang: Lang }) {
  const { show } = useRomanization();
  return (
    <ul className="flex flex-col divide-y divide-grid">
      {items.map((item) => (
        <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex flex-col">
            <span lang={lang} className="text-target-lg">{item.text}</span>
            <span className="text-small text-ink-muted">
              {[item.reading && item.reading !== item.text ? item.reading : null, show ? item.romanization : null].filter(Boolean).join(" · ")}
              {item.register ? ` · ${REGISTER[item.register]}` : ""}
            </span>
            <span>{item.meaning["pt-BR"]}</span>
          </div>
          <AudioButton text={item.reading ?? item.text} lang={lang} />
        </li>
      ))}
    </ul>
  );
}

type Line = { speaker: string; text: string; romanization?: string; translation: { "pt-BR": string } };

export function Dialogue({ lines, lang, title }: { lines: Line[]; lang: Lang; title?: string }) {
  const { show: showRoman, setShow: setShowRoman } = useRomanization();
  const [showTranslation, setShowTranslation] = useState(true);
  return (
    <div className="flex flex-col gap-4">
      {title ? <h3 className="text-h2">{title}</h3> : null}
      <div className="flex gap-4 text-small">
        <label className="flex items-center gap-2"><input type="checkbox" checked={showRoman} onChange={(e) => setShowRoman(e.target.checked)} /> Romanização</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={showTranslation} onChange={(e) => setShowTranslation(e.target.checked)} /> Tradução</label>
      </div>
      <ol className="flex flex-col gap-3">
        {lines.map((line, i) => (
          <li key={i} className="flex flex-col gap-1 rounded-[var(--radius-panel)] bg-sheet p-4">
            {line.speaker ? <span className="text-small text-ink-muted" lang={lang}>{line.speaker}</span> : null}
            <span lang={lang} className="text-target-lg">{line.text}</span>
            {showRoman && line.romanization ? <span className="text-small text-ink-muted">{line.romanization}</span> : null}
            {showTranslation ? <span>{line.translation["pt-BR"]}</span> : null}
            <span className="mt-1"><AudioButton text={line.text} lang={lang} showSlow /></span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function Grammar({ block, lang }: { block: Extract<LessonBlock, { kind: "grammar" }>; lang: Lang }) {
  // Exemplo antes da regra: o aluno vê a língua em uso e depois entende o porquê.
  return (
    <div className="flex flex-col gap-5">
      <ul className="flex flex-col gap-3">
        {block.examples.map((ex, i) => (
          <li key={i} className="paper-card flex flex-wrap items-center gap-x-4 gap-y-1 rounded-[var(--radius-panel)] px-4 py-3">
            <span lang={lang} className="text-target-lg">{ex.text}</span>
            <span className="text-ink-muted">{ex.translation["pt-BR"]}</span>
            {ex.register ? <span className="rounded-full border border-grid px-2 text-small text-ink-muted">{REGISTER[ex.register]}</span> : null}
            <span className="ml-auto"><AudioButton text={ex.text} lang={lang} /></span>
          </li>
        ))}
      </ul>
      {block.structure ? <p className="self-start rounded-[var(--radius-control)] border border-grid px-4 py-2 text-target-lg" lang={lang}>{block.structure}</p> : null}
      <p className="max-w-prose leading-relaxed">{block.explanation["pt-BR"]}</p>
      {block.contrast ? <p className="border-l-4 border-review pl-4 text-ink-muted">{block.contrast["pt-BR"]}</p> : null}
    </div>
  );
}

/** Shadowing: ouvir, repetir junto e gravar para comparar. A gravação fica só no navegador. */
export function Shadowing({ lines, lang }: { lines: Line[]; lang: Lang }) {
  const { show: showRoman } = useRomanization();
  const [recording, setRecording] = useState(false);
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);

  const toggle = async () => {
    if (recording) {
      recorder.current?.stop();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks: Blob[] = [];
      const rec = new MediaRecorder(stream);
      rec.ondataavailable = (e) => chunks.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        setUrl((old) => {
          if (old) URL.revokeObjectURL(old);
          return URL.createObjectURL(new Blob(chunks, { type: rec.mimeType }));
        });
        setRecording(false);
      };
      recorder.current = rec;
      rec.start();
      setRecording(true);
      setError(null);
    } catch {
      setError("Não foi possível usar o microfone. Você pode só repetir em voz alta.");
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-h2">Shadowing</h3>
      <p className="text-ink-muted">Ouça e repita junto, imitando o ritmo. Depois grave e compare. A gravação não sai do seu aparelho.</p>
      {lines.map((line, i) => (
        <div key={i} className="flex flex-col gap-1">
          <span lang={lang} className="text-target-lg">{line.text}</span>
          {showRoman && line.romanization ? <span className="text-small text-ink-muted">{line.romanization}</span> : null}
          <span className="text-ink-muted">{line.translation["pt-BR"]}</span>
          <span className="mt-1"><AudioButton text={line.text} lang={lang} showSlow /></span>
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" onClick={toggle}>{recording ? "Parar gravação" : "Gravar minha voz"}</Button>
        {url ? <audio controls src={url} className="h-11" /> : null}
      </div>
      {error ? <p className="text-small text-ink-muted">{error}</p> : null}
    </div>
  );
}
