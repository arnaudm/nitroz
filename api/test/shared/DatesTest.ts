import assert from 'assert';

import { parisToday } from '../../app/shared/dates';

describe('shared/dates', function () {
  it('donne le jour à Paris, même quand il est déjà le lendemain en UTC', () => {
    // 23 h 30 UTC le 31 mars = 1 h 30 le 1er avril à Paris (heure d'été)
    const day = parisToday(new Date('2027-03-31T23:30:00Z'));

    assert.deepStrictEqual([day.getFullYear(), day.getMonth() + 1, day.getDate()], [2027, 4, 1]);
  });

  it('reste la veille à Paris quand il est déjà le lendemain ailleurs', () => {
    // 22 h 30 UTC le 24 novembre = 23 h 30 à Paris (heure d'hiver)
    const day = parisToday(new Date('2026-11-24T22:30:00Z'));

    assert.deepStrictEqual([day.getFullYear(), day.getMonth() + 1, day.getDate()], [2026, 11, 24]);
  });
});
