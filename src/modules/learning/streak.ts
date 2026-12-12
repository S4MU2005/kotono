/** Utilidades de dia local (fuso do aluno), para sequência de dias e "volta amanhã". */

/** "AAAA-MM-DD" no fuso indicado. */
export function localDayKey(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

function addDays(key: string, days: number): string {
  const [y, m, d] = key.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

/**
 * Dias seguidos com estudo, terminando hoje ou ontem (estudar ainda hoje mantém a sequência).
 */
export function dayStreak(studyDates: Date[], timeZone: string, now: Date): number {
  const days = new Set(studyDates.map((d) => localDayKey(d, timeZone)));
  const today = localDayKey(now, timeZone);
  let cursor = days.has(today) ? today : addDays(today, -1);
  let count = 0;
  while (days.has(cursor)) {
    count += 1;
    cursor = addDays(cursor, -1);
  }
  return count;
}

/** Instante (UTC) em que começa o dia local `offset` dias depois do dia de `now`. */
export function startOfLocalDayAfter(now: Date, timeZone: string, offset: number): Date {
  const target = addDays(localDayKey(now, timeZone), offset);
  // Procura o instante em que o dia local vira `target` (passo de 1h basta; fusos mudam em horas cheias ou meias).
  let guess = new Date(`${target}T00:00:00Z`);
  for (let i = 0; i < 30 && localDayKey(guess, timeZone) !== target; i++) guess = new Date(guess.getTime() + 3_600_000);
  for (let i = 0; i < 30 && localDayKey(new Date(guess.getTime() - 1_800_000), timeZone) === target; i++) {
    guess = new Date(guess.getTime() - 1_800_000);
  }
  return guess;
}
