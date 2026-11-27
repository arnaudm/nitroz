import { z } from 'zod';

import type {
  StudySessionKind,
  StudySessionRow,
  StudySessionStep,
} from '../../models/StudySession';
import type { AnswerValue } from '../../models/Answer';
import type { ChapterContent } from '../tracks/chapters.service';
import { getReminderHtml } from '../tracks/chapters.service';
import { fieldWidth } from '../tracks/worksheet';
import type { Question } from '../tracks/worksheet';

export const StartSession = z.object({
  chapter: z.string().regex(/^[A-Z]\d{2}$/),
  origin: z.enum(['suggested', 'subject', 'chosen']),
  // une autre séance est en cours : l'élève a confirmé qu'elle s'arrête
  replace: z.boolean().default(false),
});

export const SessionId = z.object({ id: z.coerce.number().int().positive() });

export const LastFinishedQuery = z.object({ chapter: z.string().regex(/^[A-Z]\d{2}$/) });

export const AnswerParams = z.object({
  id: z.coerce.number().int().positive(),
  ref: z.string().regex(/^[A-Z]\d{2}-f[12]-ex\d+-[a-z]+$/),
});

// Le texte saisi, ou les rangs des cases cochées
export const SaveAnswer = z.object({
  value: z.union([z.string().max(5000), z.array(z.number().int().min(0)).max(20)]),
});

// Une question telle que le navigateur la voit : jamais la réponse attendue
export interface QuestionView {
  ref: string;
  kind: Question['kind'];
  required: boolean;
  label: string;
  options?: number;
  lines?: number;
  // un champ mathématique : clavier de maths, réponse en LaTeX
  math: boolean;
  // un champ court : sa largeur de départ, en caractères
  width?: number;
}

export interface StudySession {
  id: number;
  kind: StudySessionKind;
  step: StudySessionStep;
  chapter: { code: string; title: string; subject: string; subjectName: string };
  stars: number;
  // la fiche de cours : au cours, au rappel, et au résultat pour « Revoir le cours »
  lessonHtml: string | null;
  // au rappel : les encadrés « À retenir », la fiche entière restant à déplier
  reminderHtml: string | null;
  // la feuille en formulaire, à la feuille et au résultat ; jamais de réponse attendue
  worksheet: {
    number: number;
    attempt: number;
    html: string;
    questions: QuestionView[];
    answers: Record<string, AnswerValue | null>;
    // essai 2 ou 3 : les justes gardées (verrouillées), les questions à revoir
    locked: string[];
    redo: string[];
    // essai 2 ou 3 : l'ancienne réponse et l'indice de chaque question à revoir
    previous: Record<string, AnswerValue | null>;
    hints: Record<string, string>;
  } | null;
  // la correction de l'essai, au résultat : juste, à revoir, hors note (null)
  result: {
    score: number | null;
    passed: boolean | null;
    attempt: number;
    marks: Record<string, boolean | null>;
    hints: Record<string, string>;
    // ce que l'IA a relevé, question par question, quand il ne donne pas la réponse
    feedback: Record<string, string>;
    redoCount: number;
    // essai 2 ou 3 : combien de questions à revoir sont devenues justes
    improved: number | null;
    canRetry: boolean;
    aiUngraded: number;
  } | null;
  // le bilan, une fois la séance terminée
  summary: {
    passed: boolean;
    graded: boolean;
    score: number | null;
    attempts: number;
    star: number | null;
    next: { kind: StudySessionKind; inDays: number } | null;
    week: { done: number; planned: number };
    streakDays: number;
    sessionsToday: number;
    rewards: string[];
  } | null;
}

export interface AnswerKey {
  html: string;
  // les questions à revoir du dernier essai, pour les regarder en premier
  toReview: { ref: string; label: string }[];
}

type WorksheetData = Omit<NonNullable<StudySession['worksheet']>, 'questions'> & {
  questions: Question[];
};

// La fiche se relit à tout moment d'une séance qui l'a montrée ; la feuille 2 se fait de
// mémoire, la fiche ne revient qu'avec des questions à revoir
const lessonOpen = (
  session: StudySessionRow,
  worksheet: WorksheetData | null,
  result: StudySession['result'],
) =>
  session.kind !== 'worksheet2' ||
  (session.step === 'worksheet' && (worksheet?.attempt ?? 1) > 1) ||
  (result?.redoCount ?? 0) > 0;

export const serialize = (
  session: StudySessionRow,
  content: ChapterContent,
  stars: number,
  lessonHtml: string | null,
  worksheet: WorksheetData | null,
  result: StudySession['result'],
  summary: StudySession['summary'],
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
  lessonHtml: lessonOpen(session, worksheet, result) ? lessonHtml : null,
  reminderHtml:
    session.kind === 'retry' || session.kind === 'review'
      ? getReminderHtml(session.track, session.chapter)
      : null,
  worksheet: worksheet && {
    ...worksheet,
    questions: worksheet.questions.map((q) => ({
      ref: q.ref,
      kind: q.kind,
      required: q.required,
      label: q.label,
      options: q.options,
      lines: q.lines,
      math: q.math ?? false,
      width: fieldWidth(q),
    })),
  },
  result,
  summary,
});
