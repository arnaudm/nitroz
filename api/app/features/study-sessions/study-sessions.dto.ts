import { z } from 'zod';

import type {
  StudySessionKind,
  StudySessionRow,
  StudySessionStep,
} from '../../models/StudySession';
import type { ChapterContent } from '../tracks/chapters.service';

export const StartSession = z.object({
  chapter: z.string().regex(/^[A-Z]\d{2}$/),
  origin: z.enum(['suggested', 'subject', 'chosen']),
});

export const SessionId = z.object({ id: z.coerce.number().int().positive() });

export interface StudySession {
  id: number;
  kind: StudySessionKind;
  step: StudySessionStep;
  chapter: { code: string; title: string; subject: string; subjectName: string };
  stars: number;
  // la fiche de cours, pour l'étape du cours ou du rappel
  lessonHtml: string | null;
}

export const serialize = (
  session: StudySessionRow,
  content: ChapterContent,
  stars: number,
  lessonHtml: string | null,
): StudySession => ({
  id: session.id,
  kind: session.kind,
  step: session.step,
  chapter: {
    code: content.code,
    title: content.title,
    subject: content.subject,
    subjectName: content.subjectName,
  },
  stars,
  lessonHtml: session.step === 'lesson' || session.step === 'reminder' ? lessonHtml : null,
});
