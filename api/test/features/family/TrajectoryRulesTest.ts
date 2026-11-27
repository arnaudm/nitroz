import assert from 'assert';

import { trajectory } from '../../../app/features/family/trajectory.rules';

describe('trajectory.rules', function () {
  it('compare le réel à la cible et projette au rythme des quatre dernières semaines', function () {
    // 100 jours jusqu'à l'examen, 100 chapitres : la cible avance d'un chapitre par jour
    const starts = Array.from(
      { length: 28 },
      (_, i) => `2026-12-${String(i + 1).padStart(2, '0')}`,
    );

    const t = trajectory('2026-11-24', '2027-03-04', '2027-01-03', 100, starts)!;

    assert.strictEqual(t.started, 28);
    assert.strictEqual(t.target, 40);
    assert.strictEqual(t.gap, -12);
    // 22 chapitres sur les 28 derniers jours, prolongés sur les 60 qui restent : 28 + 47
    assert.strictEqual(t.projection, 75);
  });

  it('ne projette rien avant le premier chapitre', function () {
    const t = trajectory('2026-11-24', '2027-06-24', '2026-11-24', 136, [])!;

    assert.deepStrictEqual([t.started, t.target, t.projection, t.gap], [0, 0, 0, 0]);
  });

  it('n’a pas de trajectoire quand l’examen est passé à l’inscription', function () {
    assert.strictEqual(trajectory('2027-07-01', '2027-06-24', '2027-07-02', 136, []), null);
  });
});
