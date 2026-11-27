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

const daysBetween = (from: string, to: string) =>
  Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);

// « aujourd’hui », « demain », « dans 2 jours »
export const when = (today: string, day: string | null) => {
  const n = day ? daysBetween(today, day) : 0;
  return n <= 0 ? 'aujourd’hui' : n === 1 ? 'demain' : `dans ${n} jours`;
};
