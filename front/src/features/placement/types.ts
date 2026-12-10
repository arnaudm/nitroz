import type { Question } from '@/features/study-sessions/types';

// Reflète api/app/features/placement/placement.dto.ts

export interface PlacementExercise {
  number: number;
  title: string;
  html: string;
  questions: Question[];
}

export interface Placement {
  subject: string;
  title: string;
  introHtml: string;
  exercises: PlacementExercise[];
  // les exercices déjà envoyés : le bilan reprend au premier qui manque
  done: number[];
}

// Une réponse envoyée, avec le temps qu'elle a pris
export interface PlacementAnswer {
  ref: string;
  value: string | number[] | null;
  // null quand le temps n'a pas pu être mesuré : rien n'est alors jugé sur la vitesse
  ms: number | null;
}

export interface PlacementResult {
  chapter: { code: string; title: string; subject: string; subjectName: string } | null;
}
