import type { Kind, Step } from '@/features/today/types';

// Reflète api/app/features/study-sessions/study-sessions.dto.ts
export interface StudySession {
  id: number;
  kind: Kind;
  step: Step;
  chapter: { code: string; title: string; subject: string; subjectName: string };
  stars: number;
  lessonHtml: string | null;
  worksheet: Worksheet | null;
  result: Result | null;
}

// La correction d'un essai : juste (true), à revoir (false), hors note (null)
export interface Result {
  score: number | null;
  passed: boolean | null;
  attempt: number;
  marks: Record<string, boolean | null>;
  hints: Record<string, string>;
  redoCount: number;
}

export const PASS_SCORE = 80;

export type QuestionKind = 'text' | 'calc' | 'writing' | 'cell' | 'check';

export interface Question {
  ref: string;
  kind: QuestionKind;
  required: boolean;
  label: string;
  options?: number;
  lines?: number;
}

// Le texte saisi, ou les rangs des cases cochées
export type AnswerValue = string | number[];

export interface Worksheet {
  number: number;
  attempt: number;
  html: string;
  questions: Question[];
  answers: Record<string, AnswerValue | null>;
}

export const isFilled = (question: Question, value: AnswerValue | null | undefined) =>
  question.kind === 'check'
    ? Array.isArray(value) && value.length > 0
    : typeof value === 'string' && value.trim() !== '';

// Les étapes de chaque type de séance, dans l'ordre
export const STEPS_OF: Record<Kind, Step[]> = {
  new: ['lesson', 'worksheet', 'result', 'answer_key', 'summary'],
  retry: ['reminder', 'worksheet', 'result', 'answer_key', 'summary'],
  worksheet2: ['worksheet', 'result', 'answer_key', 'summary'],
  review: ['reminder', 'worksheet', 'result', 'answer_key', 'summary'],
};
