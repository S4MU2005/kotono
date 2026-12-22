/** Bloco cinza com o tamanho do que vai aparecer. O pulso só existe para quem aceita movimento. */
export function Bone({ className = "" }: { className?: string }) {
  return <div className={`rounded-[8px] bg-grid/70 motion-safe:animate-pulse ${className}`} />;
}

/** Área de carregamento: o desenho é decorativo, o texto é lido por leitores de tela. */
export function Loading({ label, className = "", children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <div role="status">
      <span className="sr-only">{label}</span>
      <div aria-hidden className={className}>
        {children}
      </div>
    </div>
  );
}
