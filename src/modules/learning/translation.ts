export const waitMs = 24 * 60 * 60 * 1000;
export function dueTranslations(notes: Record<string, string>, now: number) {
  return Object.entries(notes)
    .filter(([, at]) => Date.parse(at) + waitMs <= now)
    .sort((a, b) => Date.parse(a[1]) - Date.parse(b[1]))
    .map(([k]) => k);
}
export function comparable(line: string) {
  return line
    .normalize("NFKC")
    .replace(/[\s。！？.!?,、，]/gu, "")
    .toLowerCase();
}
