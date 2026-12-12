type Props = {
  lang: "ja" | "ko";
  /** Tamanho em px do carimbo. */
  size?: number;
  className?: string;
};

/**
 * Carimbo de acerto. Japonês: redondo, 正 ("certo", como o hanko).
 * Coreano: quadrado, 맞아 ("certo", como o 도장). Decorativo: o texto "Correto" fica no feedback.
 */
export function Stamp({ lang, size = 72, className = "" }: Props) {
  const round = lang === "ja";
  return (
    <span
      aria-hidden
      className={`animate-stamp pointer-events-none inline-grid place-items-center border-[4px] border-stamp text-stamp mix-blend-multiply dark:mix-blend-normal ${
        round ? "rounded-full" : "rounded-[6px]"
      } ${className}`}
      style={{ width: size, height: size, fontSize: round ? size * 0.42 : size * 0.3, lineHeight: 1 }}
      lang={lang}
    >
      {round ? "正" : (
        <span className="flex flex-col items-center leading-[1.05]">
          <span>맞</span>
          <span>아</span>
        </span>
      )}
    </span>
  );
}
