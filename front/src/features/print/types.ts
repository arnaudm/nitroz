import type { ExpectedAnswer, Question } from '@/features/study-sessions/types';

// Une fiche à imprimer (US-49) : reflète PrintFiche dans api/app/features/tracks/print.ts
export interface PrintFiche {
  code: string;
  subject: string;
  subjectName: string;
  title: string;
  kind: 'cours' | 'feuille' | 'corrige';
  number: 1 | 2 | null;
  duration: string | null;
  calculator: boolean | null;
  html: string;
  questions: Question[];
  expected: Record<string, ExpectedAnswer> | null;
  reference: string;
  generatedOn: string;
}
