export type ScriptRun = { text: string; lang?: "ja" | "ko" };

const JA = "[\\u3001-\\u303f\\u3040-\\u30ff\\u3400-\\u9fff\\uff01-\\uff5e]";
const KO = "[\\uac00-\\ud7a3\\u3130-\\u318f\\u1100-\\u11ff]";
const RUNS = new RegExp(`(${JA}+(?: +${JA}+)*)|(${KO}+(?: +${KO}+)*)`, "g");

/** Separa os trechos em japonês e coreano de um texto misto, para marcar cada um com `lang`. */
export function splitScripts(text: string): ScriptRun[] {
  const runs: ScriptRun[] = [];
  let last = 0;
  for (const match of text.matchAll(RUNS)) {
    if (match.index > last) runs.push({ text: text.slice(last, match.index) });
    runs.push({ text: match[0], lang: match[1] ? "ja" : "ko" });
    last = match.index + match[0].length;
  }
  if (last < text.length) runs.push({ text: text.slice(last) });
  return runs;
}

/** "Prazer, eu sou... (はじめまして)" → título e a expressão na língua-alvo. */
export function splitUnitTitle(title: string): { title: string; native: string | null } {
  const match = /^(.*?)\s*\(([^()]+)\)$/.exec(title);
  if (!match || !splitScripts(match[2]).some((run) => run.lang)) return { title, native: null };
  return { title: match[1], native: match[2] };
}
