import { addDays } from '../../shared/dates';
import type { Ymd } from '../../shared/dates';

const DAY = 24 * 60 * 60 * 1000;
// La projection suit le rythme des quatre dernières semaines
const RECENT_DAYS = 28;

export const daysBetween = (from: Ymd, to: Ymd) =>
  Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY);

// La trajectoire jusqu'à l'examen : les chapitres commencés (le réel), la cible (tout le
// programme, à rythme régulier depuis l'inscription) et la projection au rythme récent
export const trajectory = (
  start: Ymd,
  exam: Ymd,
  today: Ymd,
  total: number,
  firstStarts: Ymd[],
) => {
  const length = daysBetween(start, exam);
  if (length <= 0) {
    return null;
  }
  const now = Math.max(0, Math.min(daysBetween(start, today), length));
  const startedAt = (d: number) => firstStarts.filter((day) => day <= addDays(start, d)).length;
  const started = startedAt(now);
  const since = Math.min(RECENT_DAYS, now);
  const rate = since > 0 ? (started - startedAt(now - since)) / since : 0;
  const target = (total * now) / length;
  return {
    start,
    exam,
    today: addDays(start, now),
    total,
    started,
    target: Math.round(target),
    projection: Math.min(total, Math.round(started + rate * (length - now))),
    // positif : en avance sur la cible
    gap: Math.round(started - target),
    firstStarts: firstStarts.toSorted(),
  };
};
