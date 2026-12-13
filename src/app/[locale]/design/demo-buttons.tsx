"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function DemoButtons() {
  const [last, setLast] = useState<string | null>(null);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => setLast("Primário")}>Verificar</Button>
        <Button variant="secondary" onClick={() => setLast("Secundário")}>
          Pular
        </Button>
        <Button variant="ghost" onClick={() => setLast("Fantasma")}>
          Mostrar dica
        </Button>
        <Button disabled>Indisponível</Button>
      </div>
      <p aria-live="polite" className="text-small text-ink-muted">
        {last ? `Último acionado: ${last}` : "Use Tab para ver o foco visível."}
      </p>
    </div>
  );
}
