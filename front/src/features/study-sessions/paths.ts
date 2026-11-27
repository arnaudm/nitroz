import type { Step } from '@/features/today/types';

import type { StudySession } from './types';

// Une URL par étape, sous le chapitre : /chapitre/M05/seance/feuille-1. Le serveur
// reste maître de l'étape ; l'URL la montre, elle ne la décide pas.
export type View =
  | 'cours'
  | 'rappel'
  | 'feuille-1'
  | 'feuille-2'
  | 'resultat'
  | 'corrige'
  | 'bilan';

export const VIEWS: readonly View[] = [
  'cours',
  'rappel',
  'feuille-1',
  'feuille-2',
  'resultat',
  'corrige',
  'bilan',
];

export const sessionPath = (code: string, view: View) => `/chapitre/${code}/seance/${view}`;

export const viewOfStep = (step: Step, worksheet: number): View =>
  ({
    lesson: 'cours',
    reminder: 'rappel',
    worksheet: worksheet === 2 ? 'feuille-2' : 'feuille-1',
    result: 'resultat',
    answer_key: 'corrige',
    summary: 'bilan',
  })[step] as View;

// La feuille de la séance : celle de l'essai en cours, sinon la 2 pour une séance de feuille 2
const worksheetOf = (session: StudySession) =>
  session.worksheet?.number ?? (session.kind === 'worksheet2' ? 2 : 1);

export const currentView = (session: StudySession) =>
  viewOfStep(session.step, worksheetOf(session));

export const currentPath = (session: StudySession) =>
  sessionPath(session.chapter.code, currentView(session));

// La fiche de cours se relit dans toute séance dès qu'il y a des questions à revoir
const hasReview = (session: StudySession) =>
  (session.step === 'worksheet' && (session.worksheet?.attempt ?? 1) > 1) ||
  (session.result?.redoCount ?? 0) > 0;

// Ce que l'élève peut ouvrir pendant la séance, en plus de l'étape en cours ; jamais
// la feuille d'un essai déjà validé, ni le corrigé avant l'heure
export const canView = (session: StudySession, view: View) => {
  if (view === currentView(session)) {
    return true;
  }
  switch (view) {
    case 'cours':
      return !!session.lessonHtml && (session.kind === 'new' || hasReview(session));
    case 'rappel':
      return session.kind === 'retry' || session.kind === 'review';
    case 'resultat':
      return session.step === 'answer_key' && session.result !== null;
    default:
      return false;
  }
};

// Le titre de l'onglet et le retour : « Feuille 1 », « Corrigé »…
export const VIEW_LABELS: Record<View, string> = {
  cours: 'Fiche de cours',
  rappel: 'À retenir',
  'feuille-1': 'Feuille 1',
  'feuille-2': 'Feuille 2',
  resultat: 'Résultat',
  corrige: 'Corrigé',
  bilan: 'Bilan',
};

// L'action qui ramène à l'étape en cours, depuis la fiche ou le résultat
export const backLabel = (session: StudySession) =>
  ({
    lesson: 'Retour à la fiche',
    reminder: 'Retour au rappel',
    worksheet: 'Retour à ma feuille',
    result: 'Retour à mon résultat',
    answer_key: 'Retour au corrigé',
    summary: 'Retour au bilan',
  })[session.step];
