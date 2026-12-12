type Props = {
  /** Caractere ou palavra curta na língua-alvo. */
  text: string;
  lang: "ja" | "ko";
  /** Leitura de apoio (romanização), mostrada enquanto o aluno aprende. */
  reading?: string;
  /** "sm" para grades de apresentação com vários caracteres. */
  size?: "md" | "sm";
};

const GRID_LINES =
  "[background:linear-gradient(var(--grid),var(--grid))_center/1px_100%_no-repeat,linear-gradient(var(--grid),var(--grid))_center/100%_1px_no-repeat]";

/** Palco do caractere: o elemento de destaque do design system. */
export function CharacterStage({ text, lang, reading, size = "md" }: Props) {
  const small = size === "sm";
  return (
    <figure
      className={`relative flex aspect-square w-full flex-col items-center justify-center rounded-[var(--radius-stage)] bg-sheet shadow-[0_8px_30px_-12px_rgb(27_34_51/0.25)] ${
        small ? "max-w-40" : "max-w-xs"
      }`}
    >
      <div aria-hidden className={`absolute border border-dashed border-grid ${small ? "inset-3" : "inset-6"} ${GRID_LINES}`} />
      <span lang={lang} className={`relative leading-none ${small ? "text-7xl" : "text-stage"}`}>
        {text}
      </span>
      {reading ? <figcaption className="relative mt-2 text-small text-ink-muted">{reading}</figcaption> : null}
    </figure>
  );
}
