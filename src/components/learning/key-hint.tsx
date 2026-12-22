/** Tecla de atalho, só onde há teclado e mouse. Decorativa: não entra no nome do botão. */
export function KeyHint({ children, className = "" }: { children: string | number; className?: string }) {
  return (
    <kbd
      aria-hidden
      className={`hidden min-w-5 items-center justify-center rounded-[4px] border border-grid px-1 font-sans text-small leading-5 text-ink-muted [@media(hover:hover)_and_(pointer:fine)]:inline-flex ${className}`}
    >
      {children}
    </kbd>
  );
}
