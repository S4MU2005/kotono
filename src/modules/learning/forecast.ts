import { localDayKey, startOfLocalDayAfter } from "./streak";

export type ForecastDay = { /** "AAAA-MM-DD" no fuso do aluno. */ day: string; count: number };

/** Revisões por dia, de hoje até daqui a `days - 1` dias. As atrasadas entram em hoje. */
export function reviewForecast(dueAt: string[], timeZone: string, now: Date, days = 7): ForecastDay[] {
  const today = localDayKey(now, timeZone);
  const out: ForecastDay[] = Array.from({ length: days }, (_, i) => ({
    day: i === 0 ? today : localDayKey(startOfLocalDayAfter(now, timeZone, i), timeZone),
    count: 0,
  }));
  const byDay = new Map(out.map((d) => [d.day, d]));
  for (const iso of dueAt) {
    const key = localDayKey(new Date(iso), timeZone);
    const slot = key < today ? out[0] : byDay.get(key);
    if (slot) slot.count += 1;
  }
  return out;
}
