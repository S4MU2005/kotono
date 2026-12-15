import type { ExerciseDefinition } from "./schema";

const TRACK_OFFSET = { travel: 1, culture: 2, study: 3 } as const;

/**
 * Posição de cada exercício no banco (única por aula), tirada do número fixo do id, e não da ordem
 * na aula: assim, reordenar ou acrescentar exercícios nunca colide com o que já está gravado.
 * `x.e7` → 7; as variantes de `x.e7` → 1071 (viagem), 1072 (cultura), 1073 (estudos).
 */
export function exercisePositions(exercises: ExerciseDefinition[]): Map<string, number> {
  const positions = new Map<string, number>();
  for (const ex of exercises) {
    const number = /\.e(\d+)$/.exec(ex.variantOf ?? ex.id)?.[1];
    if (!number) throw new Error(`Id de exercício sem número (.eN): ${ex.id}`);
    positions.set(ex.id, ex.variantOf ? 1000 + Number(number) * 10 + TRACK_OFFSET[ex.track ?? "culture"] : Number(number));
  }
  return positions;
}
