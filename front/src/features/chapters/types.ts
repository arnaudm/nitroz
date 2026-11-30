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
  chapters: (ChapterRef & { stars: number; next: Next; mastered: boolean; ongoing: boolean })[];
}

export interface Chapter extends ChapterRef {
  today: string;
  stars: number;
  starsWon: ({ star: number; worksheet: number; date: string; score: number | null } | null)[];
  next: Next;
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
];
