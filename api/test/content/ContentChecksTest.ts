import assert from 'assert';
import path from 'node:path';

import { compare, fixedMessage } from '../../content/a-reprendre';
import type { ToReviewLine } from '../../content/a-reprendre';
import type { Defect } from '../../content/checks';
import { problemsOf } from '../../content/declared-checks';
import type { Problem } from '../../content/declared-checks';
import { loadDeclaredChapter } from '../../content/declared-sheet';
import { findChaptersDir } from '../../app/features/tracks/tracks.service';

// Le test des fiches sur un cas réel, et la liste des défauts connus. Chaque vérification
// a son propre cas dans DeclaredFormatTest.

const line = (check: string, ref: string, detail: string): ToReviewLine => ({
  check,
  ref,
  detail,
  line: 2,
});

describe('content : H01 avant et après sa reprise', () => {
  const H01 = 'histoire/H01-premiere-guerre-mondiale';
  let old: Problem[];
  let current: Problem[];
  before(() => {
    // l'ancienne version de H01, réécrite au format de US-52 par la migration du lot 7
    old = problemsOf(loadDeclaredChapter('H01', path.join(__dirname, '../fixtures/H01-ancien')));
    current = problemsOf(
      loadDeclaredChapter('H01', path.join(findChaptersDir(), '3eme-2026-2027', H01)),
    );
  });

  it('l’ancienne version échoue sur les quatre défauts trouvés par la relecture', () => {
    const found = old.map((d) => [d.check, d.ref, path.basename(d.file), d.line]);
    for (const expected of [
      // le tableau vrai/faux suivi directement de sa zone de rédaction
      [2, 'H01-f1-ex3-f', 'exercices-1.md', 49],
      // « août 1914 → début de la guerre »
      [7, 'H01-f1-ex1', 'exercices-1.md', 8],
      // le modèle de développement construit sans lignes vides
      [6, 'H01-f2-ex2', 'corrige.md', 78],
      // [rédaction … 8 lignes] pour « 8 à 10 lignes »
      [5, 'H01-f2-ex2-a', 'exercices-2.md', 39],
    ]) {
      assert.ok(
        found.some((f) => JSON.stringify(f) === JSON.stringify(expected)),
        `${expected.join(' ')} manque, trouvé :\n${found.map((f) => f.join(' ')).join('\n')}`,
      );
    }
  });

  it('la version reprise passe le test des fiches', () => {
    assert.deepStrictEqual(
      [...new Set(old.map((d) => d.check))].toSorted((a, b) => a - b),
      // 8 : le tableau vrai/faux en cases, où Vrai et Faux se cochaient ensemble
      [2, 3, 5, 6, 7, 8, 10],
    );
    assert.deepStrictEqual(
      current.map((p) => `${p.check} ${p.ref} ${p.detail}`),
      [],
    );
  });
});

describe('content/a-reprendre : la liste des défauts connus', () => {
  const defect: Defect = {
    check: 2,
    ref: 'H01-f1-ex3-f',
    file: 'exercices-1.md',
    line: 49,
    detail: 'zone sous un tableau',
  };

  it('un défaut listé ne bloque pas, un défaut absent bloque', () => {
    assert.deepStrictEqual(compare([defect], [line('2', defect.ref, defect.detail)], new Set()), {
      unlisted: [],
      fixed: [],
      unknown: [],
    });
    assert.deepStrictEqual(compare([defect], [], new Set()).unlisted, [defect]);
  });

  it('une ligne qui ne correspond plus à un défaut doit être retirée', () => {
    const { fixed } = compare([], [line('2', defect.ref, defect.detail)], new Set());
    assert.deepStrictEqual(fixed.map(fixedMessage), [
      'H01-f1-ex3-f : corrigé, retire la ligne de a-reprendre.tsv.',
    ]);
  });

  it('une ligne « à vérifier » ne demande que son identifiant', () => {
    const toCheck = line('à vérifier', 'S11-f1-ex3-b', 'une seule ☑');
    assert.deepStrictEqual(compare([], [toCheck], new Set(['S11-f1-ex3-b'])).unknown, []);
    assert.deepStrictEqual(compare([], [toCheck], new Set()).unknown, [toCheck]);
  });
});
