import { splitTarget } from "@/modules/learning/mixed-text";

/** Texto em português ou inglês com trechos na língua-alvo: cada trecho leva o próprio `lang`. */
export function MixedText({ text, lang }: { text: string; lang: "ja" | "ko" }) {
  return splitTarget(text).map((part, i) =>
    part.target ? (
      <span key={i} lang={lang} className="[overflow-wrap:anywhere] break-keep">
        {part.text}
      </span>
    ) : (
      part.text
    ),
  );
}
