import { seededShuffle } from "@/modules/exercises/shuffle";

export type RecallStatus = "new" | "learning" | "known";
type Candidate = { status: RecallStatus; opened: boolean };

/** Caracteres por rodada: curta o bastante para terminar. */
export const RECALL_SIZE = 12;

/** O que ainda não está dominado: primeiro o que está em aprendizado, depois o que a aula já mostrou e o aluno não praticou. */
export function recallPool<T extends Candidate>(chars: readonly T[]): { learning: T[]; seen: T[] } {
  return { learning: chars.filter((c) => c.status === "learning"), seen: chars.filter((c) => c.status === "new" && c.opened) };
}

/** Monta a rodada. Embaralha dentro de cada grupo: em ordem de tabela, a posição entrega a resposta. */
export function recallRound<T extends Candidate>(chars: readonly T[], seed: string, size = RECALL_SIZE): T[] {
  const { learning, seen } = recallPool(chars);
  return [...seededShuffle(learning, seed), ...seededShuffle(seen, seed)].slice(0, size);
}

export type RecallState<T> = { queue: T[]; done: number; repeated: number };

/** "Lembrei" tira da fila; "ainda não" manda para o fim. */
export function answerRecall<T>(state: RecallState<T>, remembered: boolean): RecallState<T> {
  const [first, ...rest] = state.queue;
  if (first === undefined) return state;
  return remembered
    ? { queue: rest, done: state.done + 1, repeated: state.repeated }
    : { queue: [...rest, first], done: state.done, repeated: state.repeated + 1 };
}
