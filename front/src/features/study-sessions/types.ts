import type { Kind, Step } from '@/features/today/types';

// Reflète api/app/features/study-sessions/study-sessions.dto.ts
export interface StudySession {
  id: number;
  kind: Kind;
  step: Step;
  chapter: { code: string; title: string; subject: string; subjectName: string };
  stars: number;
  lessonHtml: string | null;
}

// Les étapes de chaque type de séance, dans l'ordre
export const STEPS_OF: Record<Kind, Step[]> = {
  new: ['lesson', 'worksheet', 'result', 'answer_key', 'summary'],
  retry: ['reminder', 'worksheet', 'result', 'answer_key', 'summary'],
  worksheet2: ['worksheet', 'result', 'answer_key', 'summary'],
  review: ['reminder', 'worksheet', 'result', 'answer_key', 'summary'],
};
