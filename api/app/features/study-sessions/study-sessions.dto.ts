import { z } from 'zod';

import type {
  StudySessionKind,
  StudySessionRow,
  StudySessionStep,
} from '../../models/StudySession';
import type { AnswerValue } from '../../models/Answer';
import type { ChapterContent } from '../tracks/chapters.service';
import type { Question } from '../tracks/worksheet';

export const StartSession = z.object({
  chapter: z.string().regex(/^[A-Z]\d{2}$/),
  origin: z.enum(['suggested', 'subject', 'chosen']),
});

export const SessionId = z.object({ id: z.coerce.number().int().positive() });

export const AnswerParams = z.object({
  id: z.coerce.number().int().positive(),
  ref: z.string().regex(/^[A-Z]\d{2}-f[12]-ex\d+-[a-z]+$/),
});

// Le texte saisi, ou les rangs des cases cochées
export const SaveAnswer = z.object({
  value: z.union([z.string().max(5000), z.array(z.number().int().min(0)).max(20)]),
});

export interface StudySession {
  id: number;
  kind: StudySessionKind;
  step: StudySessionStep;
  chapter: { code: string; title: string; subject: string; subjectName: string };
  stars: number;
  // la fiche de cours, pour l'étape du cours ou du rappel
  lessonHtml: string | null;
  // la feuille en formulaire, à l'étape de la feuille
  worksheet: {
    number: number;
    attempt: number;
    html: string;
    questions: Question[];
    answers: Record<string, AnswerValue | null>;
  } | null;
}

export const serialize = (
  session: StudySessionRow,
  content: ChapterContent,
  stars: number,
  lessonHtml: string | null,
  worksheet: StudySession['worksheet'],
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
  worksheet,
});
