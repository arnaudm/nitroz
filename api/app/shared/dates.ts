// Le jour calendaire à Paris, quelle que soit l'heure du serveur. Rendu à
// minuit en heure locale : le driver l'écrit tel quel dans une colonne DATE.
export const parisToday = (now = new Date()) => {
  const [year, month, day] = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Paris',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
    .format(now)
    .split('-')
    .map(Number);
  return new Date(year, month - 1, day);
};

// Les jours se comparent et se comptent en « AAAA-MM-JJ »
export type Ymd = string;

const pad = (n: number) => String(n).padStart(2, '0');

// Une date lue dans une colonne DATE arrive à minuit, heure locale
export const toYmd = (date: Date): Ymd =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const parisTodayYmd = (now = new Date()): Ymd => toYmd(parisToday(now));

const fromYmd = (day: Ymd) => {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, date));
};

export const addDays = (day: Ymd, n: number): Ymd => {
  const d = fromYmd(day);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

// Les jours entre deux dates, en jours entiers
export const daysBetween = (from: Ymd, to: Ymd) =>
  Math.round((fromYmd(to).getTime() - fromYmd(from).getTime()) / 86400000);

const WEEKDAY_CODES = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;
export const weekdayOf = (day: Ymd) => WEEKDAY_CODES[fromYmd(day).getUTCDay()];

export const mondayOf = (day: Ymd): Ymd => addDays(day, -((fromYmd(day).getUTCDay() + 6) % 7));
