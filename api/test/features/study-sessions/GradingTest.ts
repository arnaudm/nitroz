import assert from 'assert';

import { gradeAnswer, matches, scoreOf } from '../../../app/features/study-sessions/grading';
import type { Question } from '../../../app/features/tracks/worksheet';

const text = (expected?: string[]): Question => ({
  ref: 'M01-f1-ex1-a',
  kind: 'text',
  required: true,
  label: 'a)',
  expected,
});

describe('study-sessions/grading', function () {
  describe('un nombre se compare en valeur', function () {
    it('accepte la virgule, le point, les zéros et le signe moins typographique', () => {
      assert.ok(matches('4,5', '4,5'));
      assert.ok(matches('4.5', '4,5'));
      assert.ok(matches('4,50', '4,5'));
      assert.ok(matches(' −4 ', '-4'));
      assert.ok(matches('12 000', '12000'));
    });

    it('refuse une autre valeur ou un texte', () => {
      assert.ok(!matches('4', '4,5'));
      assert.ok(!matches('quatre', '4'));
      assert.ok(!matches('', '0'));
    });
  });

  describe('une fraction se compare telle quelle', function () {
    it('accepte les espaces et le signe moins typographique', () => {
      assert.ok(matches('2/3', '2/3'));
      assert.ok(matches(' − 3 / 2', '-3/2'));
    });

    it('ne la simplifie pas à la place de l’élève', () => {
      assert.ok(!matches('4/6', '2/3'));
      assert.ok(!matches('0,666', '2/3'));
    });
  });

  describe('un mot se compare sans majuscules, espaces en trop ni point final', function () {
    it('accepte les variantes de forme', () => {
      assert.ok(matches('  Adverbe. ', 'adverbe'));
      assert.ok(matches('l’Assemblée nationale', "l'assemblée nationale"));
    });

    it('ignore les espaces autour de ; , : % < > =', () => {
      assert.ok(matches('1;2;3', '1 ; 2 ; 3'));
      assert.ok(matches('1 , 2', '1, 2'));
      assert.ok(matches('25%', '25 %'));
      assert.ok(matches('température>25', 'température > 25'));
      assert.ok(!matches('1;2', '1 ; 2 ; 3'));
    });

    it('garde les accents', () => {
      assert.ok(!matches('preposition', 'préposition'));
    });
  });

  describe('une question', function () {
    it('est juste si une des formes acceptées correspond', () => {
      assert.strictEqual(gradeAnswer(text(['4,5', '9/2']), '9/2'), true);
      assert.strictEqual(gradeAnswer(text(['4,5']), '5'), false);
    });

    it('est hors note sans réponse attendue', () => {
      assert.strictEqual(gradeAnswer(text(), '12'), null);
      assert.strictEqual(
        gradeAnswer({ ref: 'x', kind: 'calc', required: true, label: 'calcul' }, '1 + 1 = 2'),
        null,
      );
    });

    it('demande exactement les bonnes cases', () => {
      const check: Question = {
        ref: 'x',
        kind: 'check',
        required: true,
        label: 'Coche',
        options: 3,
        correct: [0, 2],
      };
      assert.strictEqual(gradeAnswer(check, [2, 0]), true);
      assert.strictEqual(gradeAnswer(check, [0]), false);
      assert.strictEqual(gradeAnswer(check, [0, 1, 2]), false);
    });
  });

  describe('la note', function () {
    it('compte les justes sur les corrigées, sans les hors-note', () => {
      assert.deepStrictEqual(scoreOf([true, true, true, true, false, null, null]), {
        score: 80,
        passed: true,
      });
      assert.deepStrictEqual(scoreOf([true, false, false]), { score: 33, passed: false });
    });

    it('n’existe pas quand rien n’est corrigé', () => {
      assert.deepStrictEqual(scoreOf([null, null]), { score: null, passed: null });
    });
  });
});
