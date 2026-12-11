import { z } from 'zod';

import type {
  StudySessionKind,
  StudySessionRow,
  StudySessionStep,
} from '../../models/StudySession';
import type { AnswerValue } from '../../models/Answer';
import { CHAPTER_CODE, QUESTION_REF } from '../../shared/chapter-codes';
import type { ChapterContent } from '../tracks/chapters.service';
import { getReminderHtml } from '../tracks/chapters.service';
import type { ExpectedAnswer } from '../tracks/corrected-sheet';
import type { FieldSize, Question } from '../tracks/worksheet';

export const StartSession = z.object({
  chapter: z.string().regex(CHAPTER_CODE),
  origin: z.enum(['suggested', 'subject', 'chosen']),
  // une autre séance est en cours : l'élève a confirmé qu'elle s'arrête
  replace: z.boolean().default(false),
});

export const SessionId = z.object({ id: z.coerce.number().int().positive() });

export const LastFinishedQuery = z.object({ chapter: z.string().regex(CHAPTER_CODE) });

export const AnswerParams = z.object({
  id: z.coerce.number().int().positive(),
  ref: z.string().regex(QUESTION_REF),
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
  // des cases : un choix unique (boutons ronds) ou multiple ; jamais la bonne option
  single?: boolean;
  lines?: number;
  // un champ mathématique : clavier de maths, réponse en LaTeX
  math: boolean;
  // un champ hors tableau : sa largeur de départ, en caractères, d'après sa taille ;
  // dans une cellule, il prend la largeur de sa colonne
  width?: number;
  // « formule » : la barre des exposants et des indices (US-52, lot 8)
  formula?: boolean;
}

// La largeur de départ de chaque taille de champ, en caractères
const WIDTHS: Record<FieldSize, number> = { court: 6, moyen: 10, long: 20 };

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
    // calculatrice: oui | non en tête de la feuille ; null si elle ne le dit pas
    calculator: boolean | null;
  } | null;
  // la correction de l'essai, au résultat : juste, à revoir, hors note (null)
  result: {
    score: number | null;
    passed: boolean | null;
    attempt: number;
    marks: Record<string, boolean | null>;
    // l'indice propre à une question, sous elle
    hints: Record<string, string>;
    // l'indice d'un exercice, par numéro (le n-ième ##), sous tout l'exercice
    exerciseHints: Record<number, string>;
    // ce que l'IA a relevé, question par question, quand il ne donne pas la réponse
    feedback: Record<string, string>;
    redoCount: number;
    // ce qui se corrige sur place, et des corrections commencées pas encore validées
    editable: string[];
    pending: boolean;
    // essai 2 ou 3 : combien de questions à revoir sont devenues justes
    improved: number | null;
    canRetry: boolean;
    aiUngraded: number;
  } | null;
  // le bilan, une fois la séance terminée
  summary: {
    // le chapitre résiste (US-62) : le choix proposé, le choix fait, ou la mise de côté
    // que le site a prise lui-même
    setAside: 'offer' | 'done' | 'forced' | null;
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

// La feuille corrigée (US-48), après la réussite ou le 3e essai seulement
export interface AnswerKey {
  // la feuille, l'explication sous chaque exercice, les erreurs fréquentes en fin de feuille
  html: string;
  // la première forme de chaque champ (HTML), les bonnes options de chaque choix
  expected: Record<string, ExpectedAnswer>;
  // les questions à revoir du dernier essai, pour les regarder en premier
  toReview: { ref: string; label: string }[];
}

// Une question pour le navigateur : ni ses formes, ni ses bonnes options, ni son entrée
export const questionView = (q: Question): QuestionView => ({
  ref: q.ref,
  kind: q.kind,
  required: q.required,
  label: q.label,
  options: q.options,
  ...(q.kind === 'check' ? { single: q.single ?? false } : {}),
  lines: q.lines,
  math: q.math ?? false,
  ...(q.size ? { width: WIDTHS[q.size] } : {}),
  ...(q.formula ? { formula: true } : {}),
});

type WorksheetData = Omit<NonNullable<StudySession['worksheet']>, 'questions'> & {
  questions: Question[];
};

// La fiche se relit à tout moment d'une séance qui l'a montrée ; la feuille 2 se fait de
// mémoire, la fiche ne revient qu'avec des questions à revoir
const lessonOpen = (session: StudySessionRow, result: StudySession['result']) =>
  session.kind !== 'worksheet2' || (result?.redoCount ?? 0) > 0;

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
  lessonHtml: lessonOpen(session, result) ? lessonHtml : null,
  reminderHtml:
    session.kind === 'retry' || session.kind === 'review'
      ? getReminderHtml(session.track, session.chapter)
      : null,
  worksheet: worksheet && {
    ...worksheet,
    questions: worksheet.questions.map(questionView),
  },
  result,
  summary,
});
