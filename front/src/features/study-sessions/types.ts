import type { Kind, Step } from '@/features/today/types';

// Reflète api/app/features/study-sessions/study-sessions.dto.ts
export interface StudySession {
  id: number;
  kind: Kind;
  step: Step;
  chapter: { code: string; title: string; subject: string; subjectName: string };
  stars: number;
  lessonHtml: string | null;
  // au rappel : les encadrés « À retenir »
  reminderHtml: string | null;
  worksheet: Worksheet | null;
  result: Result | null;
  summary: Summary | null;
}

// Le chapitre résiste (US-62) : le choix proposé, le choix fait, ou la mise de côté que
// le site a prise lui-même
export type SetAside = 'offer' | 'done' | 'forced' | null;

// Le bilan d'une séance terminée
export interface Summary {
  setAside: SetAside;
  passed: boolean;
  // une feuille sans réponses attendues n'est pas notée : elle compte comme réussie
  graded: boolean;
  score: number | null;
  attempts: number;
  star: number | null;
  next: { kind: Kind; inDays: number } | null;
  week: { done: number; planned: number };
  // les récompenses des parents que cette séance a atteintes
  rewards: string[];
  streakDays: number;
  sessionsToday: number;
}

// La réponse attendue d'une question : la première forme d'un champ, en HTML (une formule
// rendue), les bonnes options d'un choix, ou l'« Attendu » d'une zone (adulte seulement)
export interface ExpectedAnswer {
  html?: string;
  options?: number[];
  attendu?: string;
}

// La feuille corrigée (US-48) : la feuille, l'explication sous chaque exercice, les erreurs
// fréquentes en fin de feuille ; à part, la réponse attendue de chaque question
export interface AnswerKey {
  html: string;
  expected: Record<string, ExpectedAnswer>;
  toReview: { ref: string; label: string }[];
}

// La correction d'un essai : juste (true), à revoir (false), hors note (null)
export interface Result {
  score: number | null;
  passed: boolean | null;
  attempt: number;
  marks: Record<string, boolean | null>;
  // l'aide à montrer sous une question à revoir sans retour : le serveur choisit lesquelles
  hints: Record<string, string>;
  // l'indice d'un exercice (le n-ième ##), sous tout l'exercice
  exerciseHints: Record<number, string>;
  // ce que l'IA a relevé, question par question
  feedback: Record<string, string>;
  redoCount: number;
  // ce qui se corrige sur le résultat, et des corrections commencées pas encore validées
  editable: string[];
  pending: boolean;
  // essai 2 ou 3 : combien de questions à revoir sont devenues justes
  improved: number | null;
  canRetry: boolean;
  // rédactions remplies que l'IA n'a pas pu corriger : hors note
  aiUngraded: number;
}

export const PASS_SCORE = 80;
export const MAX_ATTEMPTS = 3;

export type QuestionKind = 'text' | 'calc' | 'writing' | 'check';

export interface Question {
  ref: string;
  kind: QuestionKind;
  required: boolean;
  label: string;
  options?: number;
  // des cases : un choix unique (boutons ronds) ou multiple
  single?: boolean;
  lines?: number;
  // un champ mathématique : clavier de maths, réponse en LaTeX
  math: boolean;
  // un champ hors tableau : sa largeur de départ, en caractères, d'après sa taille
  // (court, moyen, long) ; dans une cellule, il prend la largeur de sa colonne
  width?: number;
  // « formule » : la barre des exposants et des indices
  formula?: boolean;
}

// Le texte saisi, ou les rangs des cases cochées
export type AnswerValue = string | number[];

export interface Worksheet {
  number: number;
  attempt: number;
  html: string;
  questions: Question[];
  answers: Record<string, AnswerValue | null>;
  // les réponses gardées d'un essai précédent
  locked: string[];
  // calculatrice: oui | non en tête de la feuille ; null si elle ne le dit pas
  calculator: boolean | null;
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
