import type { Step } from '@/features/today/types';

import type { StudySession } from './types';

// Une URL par étape, sous le chapitre : /chapitre/M05/seance/feuille-1. Le serveur
// reste maître de l'étape ; l'URL la montre, elle ne la décide pas.
export type View =
  | 'cours'
  | 'rappel'
  | 'feuille-1'
  | 'feuille-2'
  | 'resultat-1'
  | 'resultat-2'
  | 'corrige-1'
  | 'corrige-2'
  | 'bilan';

export const VIEWS: readonly View[] = [
  'cours',
  'rappel',
  'feuille-1',
  'feuille-2',
  'resultat-1',
  'resultat-2',
  'corrige-1',
  'corrige-2',
  'bilan',
];

export const sessionPath = (code: string, view: View) => `/chapitre/${code}/seance/${view}`;

export const viewOfStep = (step: Step, worksheet: number): View =>
  ({
    lesson: 'cours',
    reminder: 'rappel',
    worksheet: worksheet === 2 ? 'feuille-2' : 'feuille-1',
    result: worksheet === 2 ? 'resultat-2' : 'resultat-1',
    answer_key: worksheet === 2 ? 'corrige-2' : 'corrige-1',
    summary: 'bilan',
  })[step] as View;

// La feuille de la séance : celle de l'essai en cours, sinon la 2 pour une séance de feuille 2
const worksheetOf = (session: StudySession) =>
  session.worksheet?.number ?? (session.kind === 'worksheet2' ? 2 : 1);

export const currentView = (session: StudySession) =>
  viewOfStep(session.step, worksheetOf(session));

export const currentPath = (session: StudySession) =>
  sessionPath(session.chapter.code, currentView(session));

export const isResultView = (view: View) => view === 'resultat-1' || view === 'resultat-2';

export const isAnswerKeyView = (view: View) => view === 'corrige-1' || view === 'corrige-2';

// La fiche de cours se relit dans toute séance dès qu'il y a des questions à revoir
const hasReview = (session: StudySession) => (session.result?.redoCount ?? 0) > 0;
// la feuille validée, plus rien n'est à deviner : la fiche se relit
const validated = (session: StudySession) =>
  session.step === 'result' || session.step === 'answer_key';

// Ce que l'élève peut ouvrir pendant la séance, en plus de l'étape en cours ; jamais
// la feuille d'un essai déjà validé, ni le corrigé avant l'heure
export const canView = (session: StudySession, view: View) => {
  if (view === currentView(session)) {
    return true;
  }
  switch (view) {
    case 'cours':
      return (
        !!session.lessonHtml && (session.kind === 'new' || hasReview(session) || validated(session))
      );
    case 'rappel':
      return session.kind === 'retry' || session.kind === 'review';
    case 'resultat-1':
    case 'resultat-2':
      return (
        session.step === 'answer_key' &&
        session.result !== null &&
        view === viewOfStep('result', worksheetOf(session))
      );
    default:
      return false;
  }
};

// L'ancienne adresse du résultat, sans numéro : celui de la feuille de la séance ; le
// corrigé, qui ne s'ouvre qu'à son étape, n'en a pas besoin
export const legacyResultPath = (session: StudySession) => {
  const view = viewOfStep('result', worksheetOf(session));
  return canView(session, view) ? sessionPath(session.chapter.code, view) : currentPath(session);
};

// Le titre de l'onglet et le retour : « Feuille 1 », « Corrigé »…
export const VIEW_LABELS: Record<View, string> = {
  cours: 'Fiche de cours',
  rappel: 'À retenir',
  'feuille-1': 'Feuille 1',
  'feuille-2': 'Feuille 2',
  'resultat-1': 'Résultat 1',
  'resultat-2': 'Résultat 2',
  'corrige-1': 'Corrigé 1',
  'corrige-2': 'Corrigé 2',
  bilan: 'Bilan',
};

// Le bouton qui reprend une séance hors de la séance : il nomme l'étape, pas « ma séance »
export const resumeLabel = (session: StudySession) =>
  ({
    lesson: 'Continuer le cours',
    reminder: 'Continuer le rappel',
    worksheet: `Continuer la feuille ${worksheetOf(session)}`,
    result: 'Voir mon résultat',
    answer_key: 'Voir le corrigé',
    summary: 'Voir mon bilan',
  })[session.step];

// Où en est la séance, en une phrase
export const ongoingText = (session: StudySession) =>
  session.step === 'worksheet'
    ? `Feuille ${worksheetOf(session)} commencée : tes réponses sont gardées.`
    : `Séance en cours : ${VIEW_LABELS[currentView(session)].toLowerCase()}.`;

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
