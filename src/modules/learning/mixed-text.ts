const TARGET = /([\u3040-\u30ff\u31f0-\u31ff\u3400-\u9fff\u3005\u1100-\u11ff\u3130-\u318f\uac00-\ud7af]+)/;

/** Separa um texto em português ou inglês dos trechos em japonês ou coreano, para cada um levar o `lang` certo. */
export function splitTarget(text: string): { text: string; target: boolean }[] {
  return text.split(TARGET).flatMap((part, i) => (part ? [{ text: part, target: i % 2 === 1 }] : []));
}
