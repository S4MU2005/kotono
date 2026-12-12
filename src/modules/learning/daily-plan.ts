export type DayPlanInput = {
  dailyMinutes: number;
  dueReviews: number;
  nextLesson?: { id: string; minutes: number };
  /** Tags de erro recorrente (últimos 7 dias). */
  weakSpots: string[];
  secondsPerReview?: number;
};

export type DayPlan = {
  reviews: { count: number; minutes: number };
  lesson?: { id: string; minutes: number };
  practice?: { tags: string[]; minutes: number };
  /** Revisões acumuladas além do dobro do tempo diário: o plano mostra só revisões. */
  overloaded: boolean;
};

const PRACTICE_MINUTES = 2;

export function planDay(input: DayPlanInput): DayPlan {
  const perReview = (input.secondsPerReview ?? 20) / 60;
  const reviewMinutesNeeded = input.dueReviews * perReview;

  if (reviewMinutesNeeded > input.dailyMinutes * 2) {
    const count = Math.floor(input.dailyMinutes / perReview);
    return { reviews: { count, minutes: input.dailyMinutes }, overloaded: true };
  }

  const reviewCap = input.dailyMinutes * 0.6;
  const reviewCount = Math.min(input.dueReviews, Math.floor(reviewCap / perReview));
  const reviewMinutes = Math.ceil(reviewCount * perReview);
  let left = input.dailyMinutes - reviewMinutes;

  const plan: DayPlan = { reviews: { count: reviewCount, minutes: reviewMinutes }, overloaded: false };
  // PRD: o plano respeita o tempo escolhido com tolerância de 20% no total.
  if (input.nextLesson && reviewMinutes + input.nextLesson.minutes <= input.dailyMinutes * 1.2) {
    plan.lesson = input.nextLesson;
    left -= input.nextLesson.minutes;
  }
  if (input.weakSpots.length > 0 && left >= PRACTICE_MINUTES) {
    plan.practice = { tags: input.weakSpots.slice(0, 3), minutes: PRACTICE_MINUTES };
  }
  return plan;
}
