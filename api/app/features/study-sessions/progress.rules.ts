import type { StudySessionKind } from '../../models/StudySession';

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
