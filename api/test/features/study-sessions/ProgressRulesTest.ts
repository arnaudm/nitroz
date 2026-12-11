import assert from 'assert';

import {
  SET_ASIDE_MAX_DAYS,
  SET_ASIDE_SESSIONS,
  canSetAside,
  nextProgress,
  outcomeOf,
  setAsideOver,
  setAsideUntil,
} from '../../../app/features/study-sessions/progress.rules';
import type { StudySessionKind } from '../../../app/models/StudySession';
import { addDays as addDaysTo } from '../../../app/shared/dates';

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

  // Étoiles et prochaine étape, chapitre par chapitre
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

  describe('mettre un chapitre de côté (US-62)', () => {
    it('propose le choix après trois essais perdus sur la feuille 1', () => {
      assert.strictEqual(canSetAside('new', false, 3), true);
      assert.strictEqual(canSetAside('retry', false, 3), true);
    });

    it('ne propose rien avant le troisième essai', () => {
      assert.strictEqual(canSetAside('new', false, 1), false);
      assert.strictEqual(canSetAside('new', false, 2), false);
    });

    it('ne propose rien sur une feuille réussie, ni sur une feuille non notée', () => {
      assert.strictEqual(canSetAside('new', true, 3), false);
      assert.strictEqual(canSetAside('new', null, 3), false);
    });

    it('ne propose rien sur la feuille 2 ni sur la révision : une étoile est déjà gagnée', () => {
      assert.strictEqual(canSetAside('worksheet2', false, 3), false);
      assert.strictEqual(canSetAside('review', false, 3), false);
    });

    it('le chapitre revient après sept séances terminées', () => {
      const mark = { after: 10 };
      assert.strictEqual(setAsideOver(mark, 16), false);
      assert.strictEqual(setAsideOver(mark, 10 + SET_ASIDE_SESSIONS), true);
    });

    it('la borne du mois est une date, posée dans due_on', () => {
      assert.strictEqual(setAsideUntil('2026-12-01'), addDaysTo('2026-12-01', SET_ASIDE_MAX_DAYS));
    });
  });
});
