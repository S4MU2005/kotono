"use client";

import { useMemo, useState } from "react";
import { AudioButton } from "@/components/learning/audio-button";
import { When } from "@/components/dashboard/when";
import { Button } from "@/components/ui/button";
import type { VocabEntry } from "@/server/learning/dashboard";

const FACET = { meaning_recognition: "significado", meaning_recall: "como se diz", reading: "leitura", listening: "escuta", writing: "escrita", usage: "uso" } as const;
const REGISTER: Record<string, string> = { polite: "educado", casual: "casual", formal: "formal", honorific: "honorífico" };

function toCsv(entries: VocabEntry[]) {
  const esc = (s: string) => `"${s.replace(/"/g, '""')}"`;
  const header = ["texto", "leitura", "romanização", "significado", "status", "próxima revisão"];
  const lines = entries.map((e) => [e.text, e.reading ?? "", e.romanization ?? "", e.meaning, e.status === "known" ? "dominado" : "aprendendo", e.nextDueAt].map(esc).join(","));
  return [header.join(","), ...lines].join("\n");
}

export function VocabList({ entries, lang }: { entries: VocabEntry[]; lang: "ja" | "ko" }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "learning" | "known">("all");
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter(
      (e) =>
        (filter === "all" || e.status === filter) &&
        (!q || [e.text, e.reading, e.romanization, e.meaning].some((v) => v?.toLowerCase().includes(q))),
    );
  }, [entries, query, filter]);

  const exportCsv = () => {
    const blob = new Blob(["﻿" + toCsv(entries)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `kotono-vocabulario-${lang}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex-1">
          <span className="sr-only">Buscar</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar palavra, leitura ou significado"
            className="min-h-11 w-full rounded-[var(--radius-control)] border border-grid bg-sheet px-4"
          />
        </label>
        <div role="radiogroup" aria-label="Filtro" className="flex gap-1 rounded-[var(--radius-control)] border border-grid bg-sheet p-1 text-small">
          {(["all", "learning", "known"] as const).map((f) => (
            <button key={f} type="button" role="radio" aria-checked={filter === f} onClick={() => setFilter(f)} className={`rounded-[8px] px-3 py-1.5 ${filter === f ? "bg-ai text-on-ai" : ""}`}>
              {f === "all" ? "Todos" : f === "learning" ? "Aprendendo" : "Dominados"}
            </button>
          ))}
        </div>
        <Button variant="secondary" onClick={exportCsv} disabled={entries.length === 0}>
          Exportar CSV
        </Button>
      </div>

      {shown.length === 0 ? (
        <p className="text-ink-muted">{entries.length === 0 ? "Seu vocabulário aparece aqui depois que você praticar numa aula." : "Nada encontrado com esse filtro."}</p>
      ) : (
        <ul className="paper-card flex flex-col divide-y divide-grid rounded-[var(--radius-panel)]">
          {shown.map((e) => (
            <li key={e.itemId} className="flex flex-wrap items-center gap-4 px-5 py-4">
              <div className="flex min-w-40 flex-col">
                <span lang={lang} className="text-target-lg">{e.text}</span>
                <span className="text-small text-ink-muted">
                  {[e.reading && e.reading !== e.text ? e.reading : null, e.romanization, e.register ? REGISTER[e.register] : null].filter(Boolean).join(" · ")}
                </span>
              </div>
              <div className="flex min-w-48 flex-1 flex-col gap-1">
                <span>{e.meaning}</span>
                <span className="flex flex-wrap gap-1">
                  {e.facets.map((f) => (
                    <span key={f.facet} className={`rounded-full border px-2 text-small ${f.status === "known" ? "border-success text-success" : "border-grid text-ink-muted"}`}>
                      {FACET[f.facet]}
                    </span>
                  ))}
                </span>
              </div>
              <div className="flex flex-col items-end gap-1 text-small text-ink-muted">
                <span>{e.status === "known" ? "Dominado" : "Aprendendo"}</span>
                <span>revisão <When iso={e.nextDueAt} /></span>
              </div>
              <AudioButton text={e.reading ?? e.text} lang={lang} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
