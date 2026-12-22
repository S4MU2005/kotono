import { textRuns } from "@/modules/exercises/text-lang";

/** Explicação com trechos na língua-alvo: cada trecho recebe o `lang` (e a fonte) certo. */
export function MixedText({ text, lang }: { text: string; lang: "ja" | "ko" }) {
  return textRuns(text, lang).map((run, i) =>
    run.lang ? (
      <span key={i} lang={run.lang} className="text-[1.08em]">
        {run.text}
      </span>
    ) : (
      run.text
    ),
  );
}
