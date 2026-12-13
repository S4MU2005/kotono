import type { ExerciseDefinition } from "./schema";

/**
 * Posição de cada exercício no banco (única por aula). Exercícios base: 1, 2, 3… na ordem do conteúdo,
 * sem contar as variantes, para que acrescentar uma variante não mude a posição dos outros.
 * Variantes por trilha: 1001, 1002…
 */
export function exercisePositions(exercises: ExerciseDefinition[]): Map<string, number> {
  const positions = new Map<string, number>();
  let base = 0;
  let variant = 1000;
  for (const ex of exercises) positions.set(ex.id, ex.variantOf ? ++variant : ++base);
  return positions;
}
