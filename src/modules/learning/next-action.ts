import type { DayPlan } from "./daily-plan";

export type TodayAction =
  | { kind: "review"; count: number; minutes: number }
  | { kind: "lesson"; id: string; minutes: number }
  | { kind: "practice"; minutes: number }
  /** Missão feita sem o carimbo: é o que resta quando todas as aulas acabaram. */
  | { kind: "mission_retry"; id: string; minutes: number };

/**
 * O que fazer hoje, na ordem; o primeiro é a ação principal da tela. Quando o plano não tem revisões,
 * a próxima aula aparece mesmo que passe do tempo diário: a tela nunca fica sem o que fazer.
 */
export function todayActions(plan: DayPlan, next: { id: string; minutes: number } | null, retry: { id: string; minutes: number } | null): TodayAction[] {
  const out: TodayAction[] = [];
  if (plan.reviews.count > 0) out.push({ kind: "review", ...plan.reviews });
  if (next && (plan.lesson || plan.reviews.count === 0)) out.push({ kind: "lesson", ...next });
  if (plan.practice) out.push({ kind: "practice", minutes: plan.practice.minutes });
  if (!next && retry && !plan.overloaded) out.push({ kind: "mission_retry", ...retry });
  return out;
}
