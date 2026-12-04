import assert from 'assert';

import { nextProgress, outcomeOf } from '../../../app/features/study-sessions/progress.rules';
import type { StudySessionKind } from '../../../app/models/StudySession';

// Les séances d'un chapitre, l'une après l'autre : [jour, réussie] ; l'étape vient du chapitre
const replay = (sessions: [day: string, passed: boolean][]) => {
  let state = {
    stars: 0,
    nextKind: 'new' as StudySessionKind | null,
    dueOn: null as string | null,
  };
  return sessions.map(([day, passed]) => {
    state = nextProgress(state.stars, state.nextKind!, passed, day);
    return [state.stars, state.nextKind, state.dueOn];
  });
};

describe('study-sessions/progress.rules', function () {
  it('feuille 1 réussie : 1re étoile, la feuille 2 dans 2 jours', () => {
    assert.deepStrictEqual(outcomeOf('new', true), { star: 1, nextKind: 'worksheet2', inDays: 2 });
    assert.deepStrictEqual(outcomeOf('retry', true), {
      star: 1,
      nextKind: 'worksheet2',
      inDays: 2,
    });
  });

  it('feuille 1 manquée : elle revient le lendemain, précédée du rappel', () => {
    assert.deepStrictEqual(outcomeOf('new', false), { star: null, nextKind: 'retry', inDays: 1 });
    assert.deepStrictEqual(outcomeOf('retry', false), { star: null, nextKind: 'retry', inDays: 1 });
  });

  it('feuille 2 réussie : 2e étoile, la révision dans une semaine', () => {
    assert.deepStrictEqual(outcomeOf('worksheet2', true), {
      star: 2,
      nextKind: 'review',
      inDays: 7,
    });
    assert.deepStrictEqual(outcomeOf('worksheet2', false), {
      star: null,
      nextKind: 'worksheet2',
      inDays: 1,
    });
  });

  it('révision réussie : 3e étoile, le chapitre est maîtrisé', () => {
    assert.deepStrictEqual(outcomeOf('review', true), { star: 3, nextKind: null, inDays: null });
    assert.deepStrictEqual(outcomeOf('review', false), {
      star: null,
      nextKind: 'review',
      inDays: 2,
    });
  });

  it('une feuille non notée compte comme réussie', () => {
    assert.deepStrictEqual(outcomeOf('new', null), outcomeOf('new', true));
  });

  // Les exemples des règles métier (docs/03-specs/regles-metier.md, section 1)
  it('F01 : trois étoiles en trois séances', () => {
    assert.deepStrictEqual(
      replay([
        ['2026-11-30', true],
        ['2026-12-02', true],
        ['2026-12-09', true],
      ]),
      [
        [1, 'worksheet2', '2026-12-02'],
        [2, 'review', '2026-12-09'],
        [3, null, null],
      ],
    );
  });

  it('G01 : des feuilles à revoir, un jour manqué, une étoile gardée', () => {
    assert.deepStrictEqual(
      replay([
        ['2026-12-01', false],
        ['2026-12-02', true],
        // le 04/12 est manqué : la feuille 2 attend, et se fait le lundi
        ['2026-12-07', true],
        ['2026-12-14', false],
        ['2026-12-16', true],
      ]),
      [
        [0, 'retry', '2026-12-02'],
        [1, 'worksheet2', '2026-12-04'],
        [2, 'review', '2026-12-14'],
        [2, 'review', '2026-12-16'],
        [3, null, null],
      ],
    );
  });
});
