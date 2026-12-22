/** Chave de busca: sem maiúsculas nem acentos latinos ("ohayo" acha "ohayō"). O dakuten e o Hangul ficam intactos. */
export const searchKey = (text: string): string =>
  text.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC");

export function matchesSearch(query: string, fields: readonly (string | undefined)[]): boolean {
  const q = searchKey(query);
  return !q || fields.some((f) => f !== undefined && searchKey(f).includes(q));
}

/** Uma linha de CSV. Neutraliza textos que planilhas leriam como fórmula. */
export const csvRow = (cells: readonly string[]): string =>
  cells.map((c) => `"${(/^[=+\-@]/.test(c) ? `'${c}` : c).replace(/"/g, '""')}"`).join(",");
