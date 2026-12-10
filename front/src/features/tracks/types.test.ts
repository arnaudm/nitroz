import { describe, expect, it } from 'vitest';

import { aLaClasse, byAge, deLaClasse, laClasse } from './types';
import type { Track } from './types';

const aTrack = (programme: string, code = programme): Track => ({
  code,
  name: programme,
  programme,
  cycle: 'college',
  exam: '',
  subjects: [],
});

describe('byAge', () => {
  it('range les classes de la plus jeune à la plus âgée', () => {
    const tracks = [aTrack('3ème'), aTrack('CM1'), aTrack('4ème'), aTrack('CM2')];

    expect(byAge(tracks).map((t) => t.programme)).toEqual(['CM1', 'CM2', '4ème', '3ème']);
  });

  it('range une classe inconnue après les autres, sans changer leur ordre', () => {
    const tracks = [aTrack('2nde'), aTrack('3ème'), aTrack('Terminale'), aTrack('CM1')];

    expect(byAge(tracks).map((t) => t.programme)).toEqual(['CM1', '3ème', '2nde', 'Terminale']);
  });

  it('garde l’ordre reçu entre deux parcours de la même classe', () => {
    const tracks = [aTrack('3ème', '3eme-2026-2027'), aTrack('3ème', '3eme-2027-2028')];

    expect(byAge(tracks).map((t) => t.code)).toEqual(['3eme-2026-2027', '3eme-2027-2028']);
  });
});

describe('l’article d’une classe', () => {
  it('accorde en genre : le CM1, la 3ème', () => {
    expect(laClasse('CM1')).toBe('le CM1');
    expect(laClasse('3ème')).toBe('la 3ème');
    expect(deLaClasse('CM1')).toBe('du CM1');
    expect(deLaClasse('4ème')).toBe('de la 4ème');
    expect(aLaClasse('CM2')).toBe('au CM2');
    expect(aLaClasse('3ème')).toBe('à la 3ème');
  });

  it('nomme une classe inconnue sans article plutôt que de se tromper', () => {
    expect(laClasse('2nde')).toBe('2nde');
    expect(deLaClasse('2nde')).toBe('de 2nde');
    expect(aLaClasse('2nde')).toBe('à 2nde');
  });
});
