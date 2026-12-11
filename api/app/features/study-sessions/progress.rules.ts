import type { StudySessionKind } from '../../models/StudySession';
import { addDays } from '../../shared/dates';
import type { Ymd } from '../../shared/dates';
import { MAX_ATTEMPTS } from './grading';

// Ce qu'une séance terminée change au chapitre (règles de la maquette,
// docs/02-maquettes, etape()). Une feuille non notée, faute de réponses
// attendues, compte comme réussie (décision du 26/11/2026).

export interface Outcome {
  // l'étoile gagnée (1, 2 ou 3), ou null
  star: number | null;
  // la prochaine séance du chapitre ; null : chapitre maîtrisé
  nextKind: StudySessionKind | null;
  // dans combien de jours elle revient
  inDays: number | null;
}

const STAR_OF: Record<StudySessionKind, number> = { new: 1, retry: 1, worksheet2: 2, review: 3 };

export const outcomeOf = (kind: StudySessionKind, passed: boolean | null): Outcome => {
  const success = passed !== false;
  if (!success) {
    // la même feuille revient : le lendemain, ou deux jours après pour la révision
    return {
      star: null,
      nextKind: kind === 'new' ? 'retry' : kind,
      inDays: kind === 'review' ? 2 : 1,
    };
  }
  if (kind === 'review') {
    return { star: 3, nextKind: null, inDays: null };
  }
  if (kind === 'worksheet2') {
    return { star: 2, nextKind: 'review', inDays: 7 };
  }
  return { star: STAR_OF[kind], nextKind: 'worksheet2', inDays: 2 };
};

// Le chapitre après une séance terminée le jour `day` : les jours se comptent depuis ce jour,
// et une étoile gagnée reste gagnée
export const nextProgress = (
  stars: number,
  kind: StudySessionKind,
  passed: boolean | null,
  day: Ymd,
) => {
  const outcome = outcomeOf(kind, passed);
  return {
    stars: Math.max(stars, outcome.star ?? 0),
    nextKind: outcome.nextKind,
    dueOn: outcome.inDays === null ? null : addDays(day, outcome.inDays),
  };
};

// --- Mettre un chapitre de côté (US-62) -------------------------------------

// Le chapitre revient de lui-même après 7 séances terminées, ou 30 jours : les séances
// portent la règle (un élève qui ne révise pas tous les jours doit avoir travaillé
// ailleurs entre-temps), les jours ramènent celui qui s'est arrêté.
export const SET_ASIDE_SESSIONS = 7;
export const SET_ASIDE_MAX_DAYS = 30;

// Au-delà, le site ne demande plus : porter le choix n'est plus à l'élève (US-62)
export const SET_ASIDE_AFTER_FAILURES = 3;

// Le choix ne se propose qu'après trois essais perdus sur la feuille 1 : la feuille 2 et
// la révision supposent une étoile déjà gagnée, le chapitre n'y « résiste » pas
export const canSetAside = (kind: StudySessionKind, passed: boolean | null, attempts: number) =>
  passed === false && attempts >= MAX_ATTEMPTS && (kind === 'new' || kind === 'retry');

export interface SetAsideMark {
  // les séances terminées au moment du départ : d'où se comptent les sept suivantes
  after: number;
}

// Le chapitre a soufflé dès que l'élève a retravaillé ailleurs. L'autre borne, le mois,
// est portée par `due_on` : elle se mesure en jours, donc une date l'exprime.
export const setAsideOver = (mark: SetAsideMark, finishedCount: number) =>
  finishedCount >= mark.after + SET_ASIDE_SESSIONS;

// Le jour où le chapitre revient au plus tard, posé dans `due_on` à la mise de côté
export const setAsideUntil = (day: Ymd) => addDays(day, SET_ASIDE_MAX_DAYS);
