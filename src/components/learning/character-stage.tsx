type Props = {
  /** Caractere ou palavra curta na língua-alvo. */
  text: string;
  lang: "ja" | "ko";
  /** Leitura de apoio (romanização), mostrada enquanto o aluno aprende. */
  reading?: string;
  /** "sm": grades com vários caracteres e exercício já corrigido, para as opções caberem na tela. */
  size?: "md" | "sm";
};

const GRID_LINES =
  "[background:linear-gradient(var(--grid),var(--grid))_center/1px_100%_no-repeat,linear-gradient(var(--grid),var(--grid))_center/100%_1px_no-repeat]";

/** Palco do caractere: o elemento de destaque do design system. */
export function CharacterStage({ text, lang, reading, size = "md" }: Props) {
  const small = size === "sm";
  const long = Array.from(text).length > 1;
  return (
    <figure
      className={`relative flex aspect-square w-full flex-col items-center justify-center paper-card mx-auto rounded-[var(--radius-stage)] ${
        small ? "max-w-32" : "max-w-60"
      }`}
    >
      <div aria-hidden className={`absolute border border-dashed border-grid ${small ? "inset-2" : "inset-4"} ${GRID_LINES}`} />
      <span lang={lang} className={`relative leading-none ${small ? (long ? "text-5xl" : "text-7xl") : long ? "text-7xl" : "text-9xl"}`}>
        {text}
      </span>
      {reading ? <figcaption className="relative mt-2 text-small text-ink-muted">{reading}</figcaption> : null}
    </figure>
  );
}
