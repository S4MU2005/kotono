"use client";

import { assemble, removeLastCharacter } from "es-hangul";

const ROWS = [
  ["ㅂ", "ㅈ", "ㄷ", "ㄱ", "ㅅ", "ㅛ", "ㅕ", "ㅑ", "ㅐ", "ㅔ"],
  ["ㅁ", "ㄴ", "ㅇ", "ㄹ", "ㅎ", "ㅗ", "ㅓ", "ㅏ", "ㅣ"],
  ["ㅋ", "ㅌ", "ㅊ", "ㅍ", "ㅠ", "ㅜ", "ㅡ"],
  ["ㄲ", "ㄸ", "ㅃ", "ㅆ", "ㅉ", "ㅘ", "ㅝ", "ㅢ"],
];

type Props = { value: string; onChange: (next: string) => void; disabled?: boolean };

/** Teclado de Hangul na tela para quem não tem o teclado coreano instalado. As letras viram sílabas sozinhas. */
export function HangulKeyboard({ value, onChange, disabled }: Props) {
  const key = "min-h-11 min-w-9 rounded-[6px] border border-grid bg-sheet px-2 font-ko text-lg hover:border-ai disabled:opacity-50";
  return (
    <div role="group" aria-label="Teclado de Hangul" className="flex flex-col gap-1.5" lang="ko">
      {ROWS.map((row, i) => (
        <div key={i} className="flex flex-wrap justify-center gap-1.5">
          {row.map((jamo) => (
            <button key={jamo} type="button" disabled={disabled} className={key} onClick={() => onChange(assemble([value, jamo]))}>
              {jamo}
            </button>
          ))}
        </div>
      ))}
      <div className="flex justify-center gap-1.5" lang="pt-BR">
        <button type="button" disabled={disabled} className={`${key} px-6 font-sans text-small`} onClick={() => onChange(`${value} `)}>
          Espaço
        </button>
        <button type="button" disabled={disabled} className={`${key} px-4 font-sans text-small`} onClick={() => onChange(removeLastCharacter(value))}>
          Apagar
        </button>
      </div>
    </div>
  );
}
