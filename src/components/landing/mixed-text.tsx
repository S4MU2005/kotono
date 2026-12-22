import { splitScripts } from "@/modules/i18n/scripts";

/** Texto da explicação com trechos em japonês ou coreano: cada trecho ganha o seu `lang`. */
export function MixedText({ text }: { text: string }) {
  return splitScripts(text).map((run, i) => (run.lang ? <span key={i} lang={run.lang} className="break-keep">{run.text}</span> : run.text));
}
