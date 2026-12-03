import assert from 'assert';
import path from 'node:path';

import { parseAnswerKey } from '../../../app/features/tracks/answer-key';
import { printedOf, printFiche } from '../../../app/features/tracks/print';
import fs from 'node:fs';

// La fiche que pnpm pdf imprime (US-49), lue dans un vrai chapitre
const M01 = path.resolve(
  __dirname,
  '../../../../chapitres/3eme-2026-2027/maths/M01-calculs-de-base',
);
const today = new Date('2026-11-30T12:00:00Z');
const print = (fiche: Parameters<typeof printFiche>[1]) =>
  printFiche(M01, fiche, '/api/print/figures/M01/', today)!;

describe('tracks : la fiche imprimée', function () {
  it('imprime le cours, chaque feuille et le corrigé de chaque feuille', () => {
    assert.deepStrictEqual(printedOf(M01), [
      'cours',
      'feuille-1',
      'feuille-2',
      'corrige-1',
      'corrige-2',
    ]);
  });

  it('le cours : son titre, sa matière, sa référence et la date', () => {
    const lesson = print('cours');
    assert.strictEqual(lesson.title, 'Calculs de base : priorités, relatifs, fractions');
    assert.strictEqual(lesson.subjectName, 'Mathématiques');
    assert.strictEqual(lesson.reference, 'M01-cours');
    assert.strictEqual(lesson.generatedOn, '30/11/2026');
    assert.match(lesson.html, /class="box/);
  });

  it('la feuille vierge ne porte aucune réponse attendue, ni dans le texte ni dans le HTML', () => {
    const sheet = print('feuille-1');
    assert.strictEqual(sheet.kind, 'feuille');
    assert.strictEqual(sheet.reference, 'M01-f1');
    assert.strictEqual(sheet.duration, '15 min');
    assert.strictEqual(sheet.calculator, false);
    assert.strictEqual(sheet.expected, null);
    const sent = JSON.stringify(sheet);
    assert.doesNotMatch(sent, /"(expected|correct|entry|target|optionNames|listItems)":[^n]/);
    assert.doesNotMatch(sent, /Corrigé de l’exercice|Erreurs fréquentes|Attendu/);
  });

  it('le corrigé : la réponse attendue de chaque question, l’« Attendu » de chaque zone, et rien d’autre du bloc de correction', () => {
    const key = print('corrige-1');
    assert.strictEqual(key.kind, 'corrige');
    assert.strictEqual(key.reference, 'M01-f1-corrige');
    assert.strictEqual(key.title, 'Calculs de base : priorités, relatifs, fractions');
    assert.match(key.html, /Corrigé de l’exercice 1[\s\S]*Erreurs fréquentes à surveiller/);
    const doc = parseAnswerKey(fs.readFileSync(path.join(M01, 'corrige.md'), 'utf8'));
    const entries = doc.sheets[0].exercises.flatMap((e) => e.entries);
    const sent = JSON.stringify(key);
    for (const entry of entries) {
      for (const c of entry.criteria) {
        if (c.kind === 'Attendu') {
          assert.ok(
            key.expected![`M01-f1-${entry.id}`]?.attendu,
            `${entry.id} : « Attendu » absent`,
          );
        } else {
          assert.ok(!sent.includes(c.text.slice(0, 30)), `${entry.id} : critère imprimé`);
        }
      }
      if (entry.value !== null) {
        assert.ok(key.expected![`M01-f1-${entry.id}`], `${entry.id} : réponse attendue absente`);
      }
    }
    assert.doesNotMatch(sent, /::: correction|cible|\{unité/);
  });

  it('une feuille sans fichier ne s’imprime pas', () => {
    assert.strictEqual(printFiche(path.join(M01, 'absent'), 'cours', '', today), null);
  });
});
