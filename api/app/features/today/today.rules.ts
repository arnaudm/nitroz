import type { StudySessionKind } from '../../models/StudySession';
import type { Weekday } from '../../models/StudySchedule';
import { addDays, mondayOf, weekdayOf } from '../../shared/dates';
import type { Ymd } from '../../shared/dates';

// Les règles de « Aujourd'hui », reprises de la maquette (docs/02-maquettes) :
// fonctions pures, sans base ni fichier, pour se tester sur des exemples.

export const SESSIONS_PER_DAY = 2;
// Jours de révision qu'on peut manquer par semaine sans casser la série
export const MISSES_PER_WEEK = 2;

// Ce qui s'ajoute à la feuille : la fiche de cours, ou l'encadré « À retenir »
const EXTRA_MINUTES: Record<StudySessionKind, number> = {
  new: 10,
  retry: 5,
  worksheet2: 0,
  review: 5,
};
export const WORKSHEET_OF: Record<StudySessionKind, 1 | 2> = {
  new: 1,
  retry: 1,
  worksheet2: 2,
  review: 1,
};

export const sessionMinutes = (kind: StudySessionKind, worksheetMinutes: number) =>
  worksheetMinutes + EXTRA_MINUTES[kind];

// --- Séances du jour ---------------------------------------------------------

export interface Progress {
  chapter: string;
  nextKind: StudySessionKind | null;
  dueOn: Ymd | null;
}

export interface CatalogSubject {
  code: string;
  chapters: { code: string; available: boolean }[];
}

export interface Proposal {
  chapter: string;
  kind: StudySessionKind;
}

// Maths et français pèsent 4 fois plus que les autres matières
const WEIGHTS: Record<string, number> = { maths: 4, francais: 4 };

// Un nouveau chapitre dans la matière la plus en retard sur sa part visée ;
// à égalité, la première dans l'ordre des matières
export const pickNewChapter = (
  subjects: CatalogSubject[],
  started: Set<string>,
  exclude: Set<string>,
): string | null => {
  const free = (c: { code: string; available: boolean }) =>
    c.available && !started.has(c.code) && !exclude.has(c.code);
  const open = subjects.filter((s) => s.chapters.some(free));
  const totalWeight = open.reduce((n, s) => n + (WEIGHTS[s.code] ?? 1), 0);
  const total = started.size + 1;
  let best: string | null = null;
  let bestLag = -Infinity;
  for (const subject of open) {
    const startedHere = subject.chapters.filter((c) => started.has(c.code)).length;
    const lag = ((WEIGHTS[subject.code] ?? 1) / totalWeight) * total - startedHere;
    if (lag > bestLag) {
      bestLag = lag;
      best = subject.chapters.find(free)!.code;
    }
  }
  return best;
};

// La prochaine séance : ce qui est dû le plus tôt (à date égale, dans l'ordre des
// matières puis des chapitres), sinon un nouveau chapitre
export const proposeSession = (
  today: Ymd,
  progress: Progress[],
  subjects: CatalogSubject[],
  exclude: Set<string>,
): Proposal | null => {
  const rank = new Map(subjects.flatMap((s) => s.chapters).map((c, i) => [c.code, i]));
  const rankOf = (chapter: string) => rank.get(chapter) ?? rank.size;
  // Un chapitre mis de côté (US-62) porte un `dueOn` à un mois : c'est lui qui l'écarte,
  // et il retombe à aujourd'hui dès que le chapitre revient.
  const due = progress
    .filter((p) => p.nextKind && p.dueOn && p.dueOn <= today && !exclude.has(p.chapter))
    .toSorted(
      (a, b) => a.dueOn!.localeCompare(b.dueOn!) || rankOf(a.chapter) - rankOf(b.chapter),
    )[0];
  if (due) {
    return { chapter: due.chapter, kind: due.nextKind! };
  }
  // les chapitres déjà pris aujourd'hui comptent comme commencés : la 2e carte ne change pas
  // quand la 1re est faite
  const started = new Set([...progress.map((p) => p.chapter), ...exclude]);
  const chapter = pickNewChapter(subjects, started, exclude);
  return chapter ? { chapter, kind: 'new' } : null;
};

// La séance en plus, une fois les séances du jour faites (US-69). Le bilan d'entrée d'une
// matière passe avant toute séance de la sienne, qu'une route refuserait : ses chapitres
// sortent du catalogue et de la progression. Les mettre dans `taken` ne suffirait pas —
// ils y compteraient comme commencés, et fausseraient l'équilibrage des matières.
export const proposeExtraSession = (
  today: Ymd,
  progress: Progress[],
  subjects: CatalogSubject[],
  taken: Set<string>,
  subjectToPlace: string | null,
): Proposal | null => {
  const open = subjects.filter((s) => s.code !== subjectToPlace);
  const reachable = new Set(open.flatMap((s) => s.chapters).map((c) => c.code));
  return proposeSession(
    today,
    progress.filter((p) => reachable.has(p.chapter)),
    open,
    taken,
  );
};

// --- Jours de révision -------------------------------------------------------

export interface Schedule {
  since: Ymd;
  days: Weekday[];
}

// Les jours en vigueur un jour donné : ceux du choix le plus récent
export const isStudyDay = (schedules: Schedule[], day: Ymd) => {
  const current = schedules
    .filter((s) => s.since <= day)
    .toSorted((a, b) => b.since.localeCompare(a.since))[0];
  return !!current && current.days.includes(weekdayOf(day));
};

const firstDay = (schedules: Schedule[]) => schedules.map((s) => s.since).toSorted()[0] ?? null;

// --- La semaine --------------------------------------------------------------

// Les séances terminées depuis lundi, sur deux par jour de révision de la semaine
export const weekProgress = (today: Ymd, schedules: Schedule[], finishedDays: Ymd[]) => {
  const monday = mondayOf(today);
  const start = firstDay(schedules);
  const done = finishedDays.filter((d) => d >= monday && d <= today).length;
  let studyDays = 0;
  for (let i = 0; i < 7; i++) {
    const day = addDays(monday, i);
    if (start && day >= start && isStudyDay(schedules, day)) {
      studyDays++;
    }
  }
  return { done, planned: studyDays * SESSIONS_PER_DAY };
};

// --- La série ----------------------------------------------------------------

export type DayState = 'done' | 'missed' | 'broken' | 'rest' | 'upcoming';

// Un jour de révision sans séance terminée est manqué : deux par semaine ne
// cassent pas la série, le suivant la remet à zéro
export const streak = (today: Ymd, schedules: Schedule[], finishedDays: Ymd[]) => {
  const done = new Set(finishedDays);
  const states = new Map<Ymd, DayState>();
  const missesTaken = new Map<Ymd, number>();
  const start = firstDay(schedules);
  let days = 0;

  for (let day = start; day && day <= today; day = addDays(day, 1)) {
    const week = mondayOf(day);
    if (done.has(day)) {
      days++;
      states.set(day, 'done');
    } else if (day === today || !isStudyDay(schedules, day)) {
      states.set(day, day === today && isStudyDay(schedules, day) ? 'upcoming' : 'rest');
    } else if ((missesTaken.get(week) ?? 0) < MISSES_PER_WEEK) {
      missesTaken.set(week, (missesTaken.get(week) ?? 0) + 1);
      states.set(day, 'missed');
    } else {
      days = 0;
      states.set(day, 'broken');
    }
  }

  const monday = mondayOf(today);
  const week = Array.from({ length: 7 }, (_, i) => {
    const day = addDays(monday, i);
    const known = states.get(day);
    const state: DayState =
      known ??
      (day > today && start && day >= start && isStudyDay(schedules, day) ? 'upcoming' : 'rest');
    return { day, state, today: day === today };
  });

  return {
    days,
    missesLeft: Math.max(0, MISSES_PER_WEEK - (missesTaken.get(monday) ?? 0)),
    savedYesterday: states.get(addDays(today, -1)) === 'missed',
    week,
  };
};
