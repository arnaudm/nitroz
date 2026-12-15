import fs from 'node:fs';
import path from 'node:path';

import assert from 'assert';

import {
  asMath,
  matchesExpression,
  parseExpression,
} from '../../../app/features/study-sessions/math';
import { findChaptersDir } from '../../../app/features/tracks/tracks.service';
import { gradeAnswer, UNREADABLE } from '../../../app/features/study-sessions/grading';
import { parseAnswerKey } from '../../../app/features/tracks/answer-key';
import type { Question } from '../../../app/features/tracks/worksheet';

const form = (value: string, expected: string) => matchesExpression(value, expected, 'form');
const equal = (value: string, expected: string) => matchesExpression(value, expected, 'value');

describe('les expressions', function () {
  describe('même écriture, à l’ordre près (=)', function () {
    // le tableau de chapitres/README.md, « Les expressions »
    const cases: [string, string, string[], string[]][] = [
      [
        'développer',
        'x^2+7x+12',
        ['x²+7x+12', '12+7x+x^2', 'x^{2}+7x+12'],
        ['(x+3)(x+4)', 'x²+3x+4x+12'],
      ],
      ['factoriser', 'x(x+3)', ['x(x+3)', '(x+3)x', '(3+x)\\times x'], ['x²+3x']],
      ['identité', '(x+5)(x-5)', ['(x−5)(x+5)', '\\left(x-5\\right)\\left(x+5\\right)'], ['x²−25']],
      ['développer', '-4x+12', ['12−4x', '12-4x'], ['−4(x−3)']],
      ['réduire', '7x', ['7x', '7×x', '7\\cdot x'], ['3x+4x']],
    ];
    for (const [what, expected, right, wrong] of cases) {
      it(`${what} : ${expected}`, function () {
        for (const value of right) {
          assert.strictEqual(form(value, expected), true, `${value} devrait être juste`);
        }
        for (const value of wrong) {
          assert.strictEqual(form(value, expected), false, `${value} devrait être à revoir`);
        }
      });
    }

    it('ne compte ni les espaces, ni le × sous-entendu, ni le signe, ni la virgule', function () {
      assert.strictEqual(form('3 × x + 2', '3x+2'), true);
      assert.strictEqual(form('(3x)+2', '3x+2'), true);
      assert.strictEqual(form('1,5 × 10^8', '1{,}5 \\times 10^8'), true);
      assert.strictEqual(form('3,6×10^{−3}', '3{,}6 \\times 10^{-3}'), true);
      assert.strictEqual(form('7−x', '-x+7'), true);
    });

    it('compte la forme : fractions, puissances, notation scientifique', function () {
      assert.strictEqual(form('\\frac{6}{4}', '\\frac{3}{2}'), false);
      assert.strictEqual(form('x×x', 'x^2'), false);
      assert.strictEqual(form('52000', '5{,}2 \\times 10^4'), false);
      assert.strictEqual(form('−(x−7)', '-x+7'), false);
    });

    it('lit une grandeur indicée comme une variable à part', function () {
      assert.strictEqual(matchesExpression('I=I_1+I_2', 'I = I_1 + I_2', 'form'), true);
      assert.strictEqual(matchesExpression('I=I_{2}+I_{1}', 'I = I_1 + I_2', 'form'), true);
      assert.strictEqual(matchesExpression('I = I1 + I2', 'I = I_1 + I_2', 'form'), true);
      assert.strictEqual(matchesExpression('I=I_1-I_2', 'I = I_1 + I_2', 'form'), false);
      assert.strictEqual(matchesExpression('U=U_1+U_2', 'I = I_1 + I_2', 'form'), false);
      // en minuscule, x2 reste x × 2
      assert.strictEqual(matchesExpression('x2', '2x', 'form'), true);
    });

    it('lit les lettres grecques comme des variables, en LaTeX ou tapées', function () {
      assert.strictEqual(matchesExpression('m=ρ×V', 'm = \\rho \\times V', 'form'), true);
      assert.strictEqual(matchesExpression('m=V\\rho', 'm = \\rho \\times V', 'form'), true);
      assert.strictEqual(matchesExpression('m=ρ+V', 'm = \\rho \\times V', 'form'), false);
      assert.strictEqual(matchesExpression('\\frac{m}{V}', '\\rho', 'value'), false);
      assert.strictEqual(matchesExpression('ΔT', '\\Delta T', 'form'), true);
      assert.strictEqual(matchesExpression('m=Vρ', 'm = \\rho V', 'form'), true);
    });

    it('lit π, en LaTeX ou tapé', function () {
      assert.strictEqual(form('π r² h', '\\pi \\times r^2 \\times h'), true);
      assert.strictEqual(
        form('\\frac{4}{3}\\pi r^{3}', '\\dfrac{4}{3} \\times \\pi \\times r^3'),
        true,
      );
      assert.strictEqual(
        equal('\\frac{\\pi r^2 h}{3}', '\\dfrac{\\pi \\times r^2 \\times h}{3}'),
        true,
      );
    });

    it('lit une équation, ses membres dans un sens ou dans l’autre', function () {
      assert.strictEqual(form('4x+7=17', '4x+7=17'), true);
      assert.strictEqual(form('17=7+4x', '4x+7=17'), true);
      assert.strictEqual(form('4x=10', '4x+7=17'), false);
      assert.strictEqual(equal('17=4x+7', '4x+7=17'), true);
    });

    it('lit un exposant écrit en caractères comme une puissance', function () {
      assert.strictEqual(form('x⁴+1', 'x^4+1'), true);
      assert.strictEqual(form('10⁻³', '10^{-3}'), true);
      assert.strictEqual(form('2¹⁰', '2^{10}'), true);
      assert.strictEqual(form('10⁻³', '10^{3}'), false);
      assert.strictEqual(equal('3²+4²', '25'), true);
    });

    it('lit les racines, en LaTeX ou tapées', function () {
      assert.strictEqual(form('\\sqrt{74}', '\\sqrt{74}'), true);
      assert.strictEqual(form('√74', '\\sqrt{74}'), true);
      assert.strictEqual(form('√75', '\\sqrt{74}'), false);
    });

    it('lit l’infini, en LaTeX ou tapé', function () {
      assert.strictEqual(form('-∞', '-\\infty'), true);
      assert.strictEqual(form('+\\infty', '+\\infty'), true);
      assert.strictEqual(form('∞', '-\\infty'), false);
      assert.strictEqual(equal('-\\infty', '-\\infty'), true);
      assert.strictEqual(equal('\\infty', '-\\infty'), false);
    });

    it('lit la valeur absolue, du clavier ou tapée', function () {
      for (const value of [
        '|x-3|',
        '\\left|x-3\\right|',
        '\\vert x-3\\vert',
        '\\lvert 3-x\\rvert',
      ]) {
        assert.strictEqual(equal(value, '\\lvert x-3\\rvert'), true, value);
      }
      assert.strictEqual(form('2|x|+1', '1+2\\lvert x\\rvert'), true);
      assert.strictEqual(form('|x|', 'x'), false);
      assert.strictEqual(equal('|x-3|', 'x-3'), false);
      assert.strictEqual(form('|x', '\\lvert x\\rvert'), null);
    });
  });

  describe('toute écriture égale (~)', function () {
    it('accepte une autre forme de la même expression', function () {
      assert.strictEqual(equal('(x+3)^2', 'x^2+6x+9'), true);
      assert.strictEqual(equal('x²+6x+9', 'x^2+6x+9'), true);
      assert.strictEqual(equal('x²+6x+8', 'x^2+6x+9'), false);
      assert.strictEqual(equal('\\frac{6}{4}', '\\frac{3}{2}'), true);
    });
  });

  it('ne sait pas lire une réponse illisible : l’IA tranchera', function () {
    assert.strictEqual(form('x^2+\\placeholder{}', 'x^2'), null);
    assert.strictEqual(form('', 'x^2'), null);
  });

  it('lit toutes les expressions attendues des feuilles', function () {
    const root = findChaptersDir();
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(full);
        } else if (/^feuille-\d\.md$/.test(entry.name)) {
          files.push(full);
        }
      }
    };
    walk(root);
    const unreadable: string[] = [];
    for (const file of files) {
      for (const [, answers] of fs.readFileSync(file, 'utf8').matchAll(/\[\.\.\.[=~]([^\]]*)\]/g)) {
        for (const answer of answers.split('|')) {
          const latex = asMath(answer);
          if (latex !== null && !parseExpression(latex)) {
            unreadable.push(`${path.relative(root, file)} : ${answer}`);
          }
        }
      }
    }
    assert.deepStrictEqual(unreadable, []);
  });
});

// Un champ [expression] et son entrée du corrigé : ses formes, et {toute écriture}
const question = (expected: string[], anyForm = false): Question => {
  const entry = parseAnswerKey(
    `# Feuille 1\n\n## Exercice 1\n\n::: correction\nex1-c = ${expected.join(' | ')}${anyForm ? ' {toute écriture}' : ''}\n:::\n`,
  ).sheets[0].exercises[0].entries[0];
  return {
    ref: 'M05-f2-ex1-c',
    kind: 'text',
    required: true,
    label: 'Résultat :',
    format: 'expression',
    exercise: 1,
    expected,
    math: true,
    entry,
  };
};

describe('gradeAnswer, les expressions', function () {
  it('corrige par la règle, accepte une autre forme donnée avec |, et passe à l’IA ce qu’elle ne lit pas', function () {
    assert.strictEqual(gradeAnswer(question(['$x^2+2x-24$']), 'x^{2}+2x-24'), true);
    assert.strictEqual(gradeAnswer(question(['$x^2+2x-24$']), '(x+6)(x-4)'), false);
    assert.strictEqual(gradeAnswer(question(['$x^2$', '$x\\times x$']), 'x×x'), true);
    assert.strictEqual(gradeAnswer(question(['$x^2+2x-24$']), 'x^2+\\placeholder{}'), UNREADABLE);
  });
});
