type Props = {
  /** Caractere ou palavra curta na língua-alvo. */
  text: string;
  lang: "ja" | "ko";
  /** Leitura de apoio (romanização), mostrada enquanto o aluno aprende. */
  reading?: string;
};

/** Palco do caractere: o elemento de destaque do design system. */
export function CharacterStage({ text, lang, reading }: Props) {
  return (
    <figure className="relative flex aspect-square w-full max-w-xs flex-col items-center justify-center rounded-[var(--radius-stage)] bg-sheet shadow-[0_8px_30px_-12px_rgb(27_34_51/0.25)]">
      <div
        aria-hidden
        className="absolute inset-6 border border-dashed border-grid [background:linear-gradient(var(--grid),var(--grid))_center/1px_100%_no-repeat,linear-gradient(var(--grid),var(--grid))_center/100%_1px_no-repeat]"
      />
      <span lang={lang} className="relative text-stage">
        {text}
      </span>
      {reading ? (
        <figcaption className="relative mt-2 text-small text-ink-muted">{reading}</figcaption>
      ) : null}
    </figure>
  );
}
