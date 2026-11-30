import assert from 'assert';

import {
  feedbackFor,
  gradeAnswer,
  gradeCalc,
  matches,
  scoreOf,
  statementTarget,
} from '../../../app/features/study-sessions/grading';
import type { Question } from '../../../app/features/tracks/worksheet';

const text = (expected?: string[]): Question => ({
  ref: 'M01-f1-ex1-a',
  kind: 'text',
  required: true,
  label: 'a)',
  expected,
});

const byAi = (feedback: string | null) => ({ feedback, graded_by: 'ai' });

describe('study-sessions/grading', function () {
  describe('un nombre se compare en valeur', function () {
    it('accepte une majuscule sans accent, jamais une minuscule', () => {
      assert.ok(matches('Etat', 'État'));
      assert.ok(matches('ETAT', 'État'));
      assert.ok(matches('Ecosse', 'Écosse'));
      assert.ok(matches('A Paris', 'À Paris'));
      assert.ok(matches('Elysée', 'Élysée'));
      assert.ok(matches('ÉLYSÉE', 'Élysée'));
      assert.ok(matches('ELYSEE', 'Élysée'));
      assert.ok(!matches('Elysee', 'Élysée'));
      assert.ok(!matches('etat', 'État'));
      assert.ok(matches('état', 'État'));
      assert.ok(matches('CA VA', 'Ça va'));
    });

    it('accepte l’unité recopiée après une valeur, et aucune autre', () => {
      for (const v of ['92', '92 %', '92%', '92\u00a0%']) {
        assert.ok(matches(v, '92', '%'), v);
      }
      assert.ok(!matches('92 €', '92', '%'));
      assert.ok(!matches('92 %%', '92', '%'));
      for (const v of ['1,2', '1,2 g', '1,2g', '1.2 G']) {
        assert.ok(matches(v, '1,2', 'g'), v);
      }
      assert.ok(!matches('1,2 kg', '1,2', 'g'));
      assert.ok(!matches('1200 mg', '1,2', 'g'));
      assert.ok(matches('68 bpm', '68', 'bpm'));
      assert.ok(matches('250 cm3', '250', 'cm³'));
      assert.ok(matches('250 cm^3', '250', 'cm³'));
      assert.ok(matches('4,50 €', '4,5', '€'));
      assert.ok(matches('4,5 euros', '4.5', '€'));
      assert.ok(matches('12 ohms', '12', 'Ω'));
      assert.ok(matches('12 Mo', '12', 'Mo'));
      assert.ok(matches('12 mo', '12', 'Mo'));
      assert.ok(!matches('12 Go', '12', 'Mo'));
      assert.ok(!matches('12 Mo', '12', 'o'));
      assert.ok(matches('12 octets', '12', 'o'));
      assert.ok(matches('8 bits', '8', 'bit'));
      assert.ok(matches('4,2 ans', '4,2', 'ans'));
      assert.ok(matches('1 an', '1', 'ans'));
      assert.ok(matches('3 jours', '3', 'jours'));
      assert.ok(matches('100 Mbit/s', '100', 'Mbit/s'));
      assert.ok(matches('3/4 L', '3/4', 'L'));
      assert.ok(!matches('0,75 L', '3/4', 'L'));
      // sans unité après le champ, rien ne change
      assert.ok(!matches('92 %', '92'));
      // une réponse en mots ne prend pas d'unité
      assert.ok(!matches('rouge %', 'rouge', '%'));
    });

    it('ne tient pas compte des espaces en trop, même à la suite', () => {
      assert.ok(matches('ancêtre  commun', 'ancêtre commun'));
      assert.ok(matches(' ancêtre \t commun ', 'ancêtre commun'));
      assert.ok(!matches('ancêtrecommun', 'ancêtre commun'));
    });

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

  describe('une zone de calcul numérique', function () {
    const e = 'e) 30−2×(4+6)÷5 :';
    const A = 'A=−3+4×(−2)';

    const ok = { correct: true, feedback: null };

    it('accepte des étapes justes, même condensées et sans le résultat', () => {
      assert.deepStrictEqual(gradeCalc(e, '30 - 2 * 2'), ok);
      assert.deepStrictEqual(gradeCalc(A, '-3 -8'), ok);
      assert.deepStrictEqual(gradeCalc('B=(−3+4)×(−2)', '1 * -2'), ok);
      assert.deepStrictEqual(gradeCalc(e, '30 − 2×10÷5\n= 30 − 20÷5\n= 30 − 4\n= 26'), ok);
      assert.deepStrictEqual(gradeCalc(A, 'A = -3 + (-8)\nA = -11'), ok);
      // l'énoncé recopié en tête, puis des étapes
      assert.deepStrictEqual(gradeCalc(A, '-3 + 4 × (-2) = -3 - 8 = -11'), ok);
    });

    it('refuse une égalité fausse, en citant la ligne', () => {
      assert.deepStrictEqual(gradeCalc(e, '30 - 20 ÷ 5\n2 × 10 = 30'), {
        correct: false,
        feedback: 'La ligne « 2 × 10 = 30 » est fausse : vérifie-la.',
      });
      assert.strictEqual(gradeCalc(A, '-3 + 8 = -11')?.correct, false);
    });

    it('refuse une zone sans étape : le résultat seul, l’énoncé recopié', () => {
      assert.deepStrictEqual(gradeCalc(e, '26'), {
        correct: false,
        feedback: 'Écris les étapes de ton calcul, pas seulement le résultat.',
      });
      assert.deepStrictEqual(gradeCalc(e, '30 − 2 × (4 + 6) ÷ 5'), {
        correct: false,
        feedback: 'Continue le calcul : recopier l’énoncé ne suffit pas.',
      });
      assert.deepStrictEqual(gradeCalc(A, '-3+4*(-2) = -11'), {
        correct: false,
        feedback: 'Écris les étapes entre le calcul de départ et le résultat.',
      });
    });

    it('laisse l’IA trancher ce qu’elle ne sait pas lire', () => {
      // une étape d'une autre valeur : une erreur, ou un calcul posé à part
      assert.strictEqual(gradeCalc(e, '4+6=10\n2×10=20\n20÷5=4\n30-4=26'), null);
      assert.strictEqual(gradeCalc(A, '1 * -2'), null);
      assert.strictEqual(gradeCalc(A, 'je fais 4 fois -2'), null);
      assert.strictEqual(gradeCalc('a) Développe 5(2x+3)', '10x + 15'), null);
      assert.strictEqual(gradeCalc('Justifie ta réponse', '3 + 4'), null);
    });

    describe('dont l’expression est dans l’énoncé', function () {
      // M01, feuille 2, exercice 5 : la zone s'appelle « Question 1 »
      const statement =
        'Calcule $A = \\dfrac{2}{3} + \\dfrac{1}{3} \\times \\dfrac{5}{2}$ en détaillant les étapes.\n\n[cadre 2]\n\n$A =$ [...]';
      const target = statementTarget(statement);
      const zone = (answer: string) => gradeCalc('Question 1', answer, target);

      it('accepte des étapes faites de tête, regroupées ou pas simplifiées', () => {
        assert.deepStrictEqual(zone('2/3 + 5/6 = 9/6'), ok);
        assert.deepStrictEqual(zone('4/6 + 5/6 = 9/6'), ok);
        assert.deepStrictEqual(zone('2/3 + 5/6'), ok);
        assert.deepStrictEqual(zone('A = 2/3 + 5/6 = 4/6 + 5/6 = 9/6 = 3/2'), ok);
      });

      it('refuse une ligne fausse, le résultat seul ou l’énoncé recopié', () => {
        assert.strictEqual(zone('2/3 + 5/6 = 7/9')?.correct, false);
        assert.deepStrictEqual(zone('3/2'), {
          correct: false,
          feedback: 'Écris les étapes de ton calcul, pas seulement le résultat.',
        });
        assert.deepStrictEqual(zone('2/3 + 1/3 * 5/2'), {
          correct: false,
          feedback: 'Continue le calcul : recopier l’énoncé ne suffit pas.',
        });
      });

      it('laisse l’IA suivre des calculs posés à part', () => {
        assert.strictEqual(zone('1/3 * 5/2 = 5/6\n2/3 + 5/6 = 9/6'), null);
        assert.strictEqual(zone('2/3 + 1/3 = 1\n1 * 5/2 = 5/2'), null);
      });

      it('ne lit que l’énoncé qui nomme une seule expression numérique', () => {
        assert.strictEqual(statementTarget('Calcule $A = 2 + 3$ et $B = 4 × 5$.'), null);
        assert.strictEqual(statementTarget('Développe $A = 3(x + 2)$.'), null);
        assert.strictEqual(statementTarget('Léa dépense $\\frac{1}{4}$ de son argent.'), null);
      });
    });
  });

  describe('ce qui manque, montré à l’élève', function () {
    const questions: Question[] = [
      { ref: 'M01-f1-ex4-a', kind: 'calc', required: true, label: 'A=−3+4×(−2)' },
      { ...text(['-11']), ref: 'M01-f1-ex4-b' },
      { ...text(['$10x+15$']), ref: 'M01-f1-ex4-d' },
      { ...text(['26']), ref: 'M01-f1-ex1-f' },
    ];
    const calc = questions[0];

    it('est montré tel quel quand il ne donne pas la réponse', () => {
      assert.strictEqual(
        feedbackFor(calc, byAi('Tu as oublié le signe de 4 × (−2).'), questions),
        'Tu as oublié le signe de 4 × (−2).',
      );
      // une réponse attendue d'un autre exercice ne compte pas
      assert.ok(feedbackFor(calc, byAi('Il manque 26 étapes.'), questions));
      assert.ok(feedbackFor(calc, byAi('Ce n’est pas -110.'), questions));
    });

    it('est caché s’il donne une réponse attendue de l’exercice', () => {
      assert.strictEqual(feedbackFor(calc, byAi('Le résultat est −11.'), questions), null);
      assert.strictEqual(feedbackFor(calc, byAi('On trouve 10x+15'), questions), null);
      assert.strictEqual(feedbackFor(calc, byAi(null), questions), null);
    });

    it('vient de la règle : montré tel quel, même s’il cite la réponse de l’élève', () => {
      const line = 'La ligne « -3 + 8 = -11 » est fausse : vérifie-la.';
      assert.strictEqual(feedbackFor(calc, { feedback: line, graded_by: 'rule' }, questions), line);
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
