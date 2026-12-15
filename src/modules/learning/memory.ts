import { DefaultScheduler, Rating } from "ts-fsrs";
import type { Grade } from "./grading";

/** Retenção-alvo padrão (docs/LEARNING_ENGINE.md). */
export const DESIRED_RETENTION = 0.9;

/** Estado FSRS serializável (datas em ISO), guardado em memory_states.card. */
export type MemoryCard = {
  stability: number;
  stabilityFast?: number;
  difficulty: number;
  state: number;
  scheduleStatus?: string;
  dueAt: string;
  lastReviewAt: string | null;
  cardId?: string;
  reps: number;
  lapses: number;
  scheduledDays: number;
  learningStep: number;
  /** Acertos que vieram um dia ou mais depois da revisão anterior, desde o último erro. */
  spacedHits?: number;
};

/** Intervalo mínimo para um acerto provar memória, e não lembrança da mesma sessão. 20 h = "no dia seguinte". */
const SPACED_MS = 20 * 3_600_000;

export type ReviewLogEntry = Record<string, unknown>;

type Scheduler = Awaited<ReturnType<typeof DefaultScheduler>>;
let schedulerPromise: Promise<Scheduler> | null = null;

function scheduler() {
  schedulerPromise ??= DefaultScheduler({ desiredRetention: DESIRED_RETENTION, enableFuzz: false });
  return schedulerPromise;
}

const RATING: Record<Grade, number> = {
  again: Rating.Again,
  hard: Rating.Hard,
  good: Rating.Good,
  easy: Rating.Easy,
};

function serialize<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function revive(card: MemoryCard) {
  return {
    ...card,
    dueAt: new Date(card.dueAt),
    lastReviewAt: card.lastReviewAt ? new Date(card.lastReviewAt) : null,
  };
}

export async function createMemory(now: Date): Promise<MemoryCard> {
  const s = await scheduler();
  return serialize(s.newCard({ now })) as unknown as MemoryCard;
}

export async function reviewMemory(
  card: MemoryCard,
  grade: Grade,
  now: Date,
): Promise<{ card: MemoryCard; revlog: ReviewLogEntry }> {
  const s = await scheduler();
  const result = s.review({ card: revive(card) as never, grade: RATING[grade] as never, now });
  const spaced = card.lastReviewAt !== null && now.getTime() - new Date(card.lastReviewAt).getTime() >= SPACED_MS;
  const spacedHits = grade === "again" ? 0 : (card.spacedHits ?? 0) + (spaced ? 1 : 0);
  return { card: { ...(serialize(result.card) as unknown as MemoryCard), spacedHits }, revlog: serialize(result.revlog) as ReviewLogEntry };
}

/** Probabilidade de lembrar agora (0..1). Cartão nunca revisado: 0. */
export async function retrievability(card: MemoryCard, now: Date): Promise<number> {
  if (!card.lastReviewAt) return 0;
  const s = await scheduler();
  const elapsed = s.chrono.difference(new Date(card.lastReviewAt) as never, now as never);
  const value = s.model.forgettingCurve(revive(card) as never, elapsed as never) as unknown as number;
  return Math.max(0, Math.min(1, value));
}
