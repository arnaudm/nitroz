import { KINDS } from '@/features/today/types';
import type { Kind } from '@/features/today/types';

// Reflète api/app/features/chapters/chapters.dto.ts
interface ChapterRef {
  code: string;
  title: string;
  subject: string;
  subjectName: string;
}

export type Next = { kind: Kind; dueOn: string | null } | null;

export interface ChapterList {
  today: string;
  chapters: (ChapterRef & {
    stars: number;
    next: Next;
    setAside: boolean;
    mastered: boolean;
    ongoing: boolean;
  })[];
}

export interface Chapter extends ChapterRef {
  today: string;
  stars: number;
  starsWon: ({ star: number; worksheet: number; date: string; score: number | null } | null)[];
  next: Next;
  setAside: boolean;
  started: boolean;
  mastered: boolean;
  ongoing: boolean;
  history: {
    date: string;
    kind: Kind;
    worksheet: number;
    attempts: number;
    score: number | null;
    passed: boolean;
  }[];
  pdfs: { label: string; url: string }[];
}

const daysBetween = (from: string, to: string) =>
  Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);

// « aujourd’hui », « demain », « dans 2 jours »
export const when = (today: string, day: string | null) => {
  const n = day ? daysBetween(today, day) : 0;
  return n <= 0 ? 'aujourd’hui' : n === 1 ? 'demain' : `dans ${n} jours`;
};

const EARLY_ACTIONS: Record<Exclude<Kind, 'new'>, string> = {
  retry: 'Refaire la feuille 1 maintenant',
  worksheet2: 'Faire la feuille 2 maintenant',
  review: 'Faire la révision maintenant',
};

// L'étape d'un chapitre commencé, pas encore due : elle se fait quand même, mais en second (D3)
export const earlyStep = (
  c: Pick<Chapter, 'today' | 'next' | 'ongoing' | 'mastered' | 'setAside'>,
) => {
  const next = c.next;
  if (
    c.ongoing ||
    c.mastered ||
    c.setAside ||
    !next?.dueOn ||
    next.kind === 'new' ||
    next.dueOn <= c.today
  ) {
    return null;
  }
  return {
    text: `Prochaine étape : ${KINDS[next.kind].label.toLowerCase()}, ${when(c.today, next.dueOn)}. Elle marche mieux en attendant.`,
    action: EARLY_ACTIONS[next.kind],
  };
};

// « 24 nov. »
export const shortDate = (day: string) =>
  new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(
    new Date(`${day}T00:00:00Z`),
  );

// L'ordre des matières du site, celui de l'API (tracks.service.ts, SUBJECTS)
export const SUBJECT_ORDER = [
  'maths',
  'francais',
  'histoire',
  'geographie',
  'emc',
  'physique-chimie',
  'svt',
  'technologie',
  'ses',
  'snt',
];
