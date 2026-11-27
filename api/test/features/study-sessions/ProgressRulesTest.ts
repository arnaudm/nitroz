import assert from 'assert';

import { outcomeOf } from '../../../app/features/study-sessions/progress.rules';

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
});
