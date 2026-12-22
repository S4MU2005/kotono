"use client";

import { Check } from "lucide-react";
import { useI18n } from "@/components/i18n/i18n-provider";
import type { Group } from "@/modules/library/script-table";
import type { LibraryChar } from "@/server/learning/library";
import { useReading } from "./use-reading";

type Props = {
  groups: Group<LibraryChar>[];
  lang: "ja" | "ko";
  selectedId: string;
  /** De memória: a tabela mostra só as leituras. */
  hideCharacters: boolean;
  onSelect: (char: LibraryChar) => void;
};

/** Tabela da escrita, como folha quadriculada: linhas por consoante, colunas por vogal. */
export function ScriptGrid({ groups, lang, selectedId, hideCharacters, onSelect }: Props) {
  const { t, format } = useI18n();
  const w = t.library.writing;
  const reading = useReading();
  // De memória, o rótulo "ㅗ +" entregaria a letra: vira "o +".
  const labelOf = (r: { label: string; labelIsTarget: boolean }) =>
    hideCharacters && r.labelIsTarget ? r.label.replace(/[ㅗㅜㅡ]/, (c) => ({ ㅗ: "o", ㅜ: "u", ㅡ: "eu" })[c]!) : r.label;
  const rowName = (label: string) => (label ? format(w.row, { row: label }) : null);

  // Coreano em duas colunas: consoantes de um lado, vogais do outro.
  const vowels = groups.filter((g) => g.id === "simpleVowels" || g.id === "combinedVowels");
  const columns = vowels.length > 0 ? [groups.filter((g) => !vowels.includes(g)), vowels] : [groups];

  return (
    <div className={`grid items-start gap-x-6 gap-y-8 ${columns.length > 1 ? "sm:grid-cols-2" : ""}`}>
      {columns.map((column, at) => (
        <div key={at} className="flex min-w-0 flex-col gap-8">
          {column.map((g) => {
            const width = Math.max(g.id === "long" ? 5 : 0, ...g.rows.map((r) => r.cells.length));
            return (
              <section key={g.id} aria-labelledby={`group-${g.id}`} className="flex min-w-0 flex-col gap-2">
                <h2 id={`group-${g.id}`} className="font-semibold">{w.groups[g.id]}</h2>
                <table className="w-full table-fixed border-collapse">
                  <colgroup>
                    <col className="w-9" />
                    {Array.from({ length: width }, (_, i) => <col key={i} />)}
                    <col className="w-10" />
                  </colgroup>
                  <thead className={g.columns.length === 0 ? "sr-only" : ""}>
                    <tr className="text-small text-ink-muted">
                      <th scope="col" className="font-normal"><span className="sr-only">{w.rowKind}</span></th>
                      {Array.from({ length: width }, (_, i) => (
                        <th key={i} scope="col" className="pb-1 font-normal">
                          {g.columns[i] ? ((w.columns as Record<string, string>)[g.columns[i]] ?? g.columns[i]) : <span className="sr-only">{i + 1}</span>}
                        </th>
                      ))}
                      <th scope="col" className="font-normal"><span className="sr-only">{w.progressColumn}</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {g.rows.map((r) => {
                      const known = r.items.filter((c) => c.status === "known").length;
                      return (
                        <tr key={r.id}>
                          <th scope="row" className="text-small font-normal text-ink-muted">
                            <span aria-hidden lang={r.labelIsTarget && !hideCharacters ? lang : undefined}>{labelOf(r)}</span>
                            <span className="sr-only">{rowName(labelOf(r)) ?? (g.id === "basic" ? w.vowelRow : w.groups[g.id])}</span>
                          </th>
                          {Array.from({ length: width }, (_, i) => {
                            const slot = r.cells[i];
                            if (!slot) return <td key={i} className={r.cells.length === width ? "border border-grid" : ""} />;
                            if (!slot.item) {
                              return (
                                <td key={i} className="border border-grid text-center text-2xl text-ink-muted">
                                  {hideCharacters ? null : <span lang={lang}>{slot.char}</span>}
                                </td>
                              );
                            }
                            const c = slot.item;
                            const selected = c.itemId === selectedId;
                            return (
                              <td key={i} className="border border-grid bg-sheet p-0">
                                <button
                                  type="button"
                                  aria-pressed={selected}
                                  onClick={() => onSelect(c)}
                                  className={`relative flex h-15 w-full flex-col items-center justify-center focus-visible:z-10 ${
                                    selected ? "bg-accent text-on-accent ring-2 ring-ink ring-inset" : "hover:bg-paper"
                                  }`}
                                >
                                  {hideCharacters ? (
                                    <span className={reading(c, "short").length > 4 ? "text-small" : "text-lg"}>{reading(c, "short")}</span>
                                  ) : (
                                    <>
                                      <span lang={lang} className="text-[1.75rem] leading-none">{c.text}</span>
                                      <span className={`mt-0.5 text-small leading-none ${selected ? "" : "text-ink-muted"}`}>{reading(c, "short")}</span>
                                    </>
                                  )}
                                  <StatusMark status={c.status} selected={selected} />
                                  <span className="sr-only">{t.writing.statuses[c.status]}</span>
                                </button>
                              </td>
                            );
                          })}
                          <td className="text-right text-small text-ink-muted tabular-nums">
                            <span aria-hidden>{known}/{r.items.length}</span>
                            <span className="sr-only">{format(w.rowMastered, { known, total: r.items.length })}</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </section>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function StatusMark({ status, selected = false }: { status: LibraryChar["status"]; selected?: boolean }) {
  const at = "absolute top-1 right-1";
  if (status === "known") return <Check aria-hidden strokeWidth={3} className={`${at} size-3 ${selected ? "" : "text-success"}`} />;
  if (status === "learning") return <span aria-hidden className={`${at} m-0.5 size-1.5 rounded-full ${selected ? "bg-current" : "bg-review"}`} />;
  return null;
}

export function ScriptLegend() {
  const { t } = useI18n();
  const s = t.writing.statuses;
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1 text-small text-ink-muted">
      <li className="flex items-center gap-1.5"><Check aria-hidden strokeWidth={3} className="size-3 text-success" /> {s.known}</li>
      <li className="flex items-center gap-1.5"><span aria-hidden className="size-1.5 rounded-full bg-review" /> {s.learning}</li>
      <li>2/5 {t.library.writing.legendRow}</li>
    </ul>
  );
}
