import assert from 'assert';

import {
  asFraction,
  asNumber,
  calcTargetOf,
  expectedTerms,
  feedbackFor,
  gradeAnswer,
  gradeCalcAgainst,
  nearMissHint,
  scoreOf,
} from '../../../app/features/study-sessions/grading';
import { formsOf, itemsOf, parseAnswerKey } from '../../../app/features/tracks/answer-key';
import type { DeclaredFormat } from '../../../app/features/tracks/answer-key';
import type { Question } from '../../../app/features/tracks/worksheet';

// Une question et son entrée du corrigé : « ex1-a = <entry> »
const field = (format: DeclaredFormat, entry: string, ref = 'H01-f1-ex1-a'): Question => {
  const key = parseAnswerKey(
    `# Feuille 1\n\n## Exercice 1\n\n::: correction\nex1-a = ${entry}\n:::\n`,
  );
  const e = key.sheets[0].exercises[0].entries[0];
  return {
    ref,
    kind: 'text',
    required: true,
    label: 'a)',
    format,
    exercise: 1,
    entry: e,
    ...(format === 'liste'
      ? { listItems: itemsOf(e), expected: itemsOf(e).flat() }
      : { expected: formsOf(e) }),
  };
};

// Une réponse correspond-elle à une forme, comparée selon sa nature : un nombre, une
// fraction, sinon un texte ; unit : l'unité imprimée après le champ, {unité U}
const matches = (value: string, expected: string, unit?: string) => {
  const format =
    asNumber(expected) !== null ? 'nombre' : asFraction(expected) !== null ? 'fraction' : 'texte';
  const entry = `${expected}${unit && format !== 'texte' ? ` {unité ${unit}}` : ''}`;
  return gradeAnswer(field(format, entry), value) === true;
};

const text = (expected?: string[]): Question =>
  expected
    ? field('nombre', expected.join(' | '), 'M01-f1-ex1-a')
    : { ...field('nombre', '1'), entry: undefined, expected: undefined };

// un champ de vocabulaire, où seul le sens compte : {article, presque}
const vocab = (expected: string[], options = 'article, presque'): Question =>
  field('texte', `${expected.join(' | ')}${options ? ` {${options}}` : ''}`);

// Une zone de calcul et sa cible écrite dans le corrigé : « ex1-e cible $…$ »
const calcZone = (target: string): Question => ({
  ref: 'M01-f1-ex1-e',
  kind: 'calc',
  required: true,
  label: 'Tes étapes :',
  format: 'calcul',
  exercise: 1,
  target: `$${target}$`,
});

const grade = (q: Question, answer: string) => gradeCalcAgainst(calcTargetOf(q), answer);

const byAi = (feedback: string | null) => ({ feedback, graded_by: 'ai' });

// L'indice d'une réponse presque juste, qui reste à revoir
const hint = (question: Question, value: string) => {
  assert.strictEqual(gradeAnswer(question, value), false, value);
  return nearMissHint(question, value);
};

describe('study-sessions/grading', function () {
  describe('un nombre se compare en valeur', function () {
    it('accepte une majuscule sans accent, jamais une minuscule', () => {
      assert.ok(matches('Etat', 'État'));
      assert.ok(matches('ETAT', 'État'));
      assert.ok(matches('coeur', 'cœur'));
      assert.ok(matches('COEUR', 'Cœur'));
      assert.ok(matches('cœur', 'coeur'));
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

  describe('un chiffre en indice', function () {
    const co2 = field('texte', 'CO₂');

    it('accepte le même chiffre écrit normalement, avec ou sans « formule »', () => {
      assert.strictEqual(gradeAnswer(co2, 'CO₂'), true);
      assert.strictEqual(gradeAnswer(co2, 'CO2'), true);
      assert.strictEqual(gradeAnswer({ ...co2, formula: true }, 'co2'), true);
      assert.strictEqual(gradeAnswer(field('texte', 'H₂O'), 'H2O'), true);
      assert.strictEqual(gradeAnswer(field('liste', 'O₂ ; CO₂ {sans ordre}'), 'CO2 ; O2'), true);
      // {casse} ne compte que les lettres
      assert.strictEqual(gradeAnswer(field('texte', 'CO₂ {casse}'), 'CO2'), true);
    });

    it('refuse un exposant à sa place, ou un autre chiffre', () => {
      assert.strictEqual(gradeAnswer(co2, 'CO²'), false);
      assert.strictEqual(gradeAnswer(co2, 'CO3'), false);
      assert.strictEqual(nearMissHint(co2, 'CO²'), null);
    });

    it('ne change rien aux exposants ni aux chiffres écrits normalement', () => {
      assert.strictEqual(gradeAnswer(field('texte', '10⁶'), '106'), false);
      assert.strictEqual(gradeAnswer(field('texte', 'Mg²⁺'), 'Mg2+'), false);
      // une forme écrite sans indice n'accepte pas l'indice
      assert.strictEqual(gradeAnswer(field('texte', 'CO2'), 'CO₂'), false);
    });
  });

  describe('un article ajouté devant un mot', function () {
    it('ne rend pas fausse une réponse attendue écrite sans article', () => {
      const tranchee = vocab(['tranchée', 'une tranchée', 'tranchées']);
      for (const v of ['les tranchées', 'Les tranchées', 'la tranchée', 'des tranchées']) {
        assert.strictEqual(gradeAnswer(tranchee, v), true, v);
      }
      assert.strictEqual(gradeAnswer(vocab(['armistice']), 'l’armistice'), true);
      assert.strictEqual(gradeAnswer(vocab(['acier']), "de l'acier"), true);
      assert.strictEqual(gradeAnswer(vocab(['sève élaborée']), 'de la sève élaborée'), true);
      assert.strictEqual(gradeAnswer(vocab(['11 novembre 1918']), 'le 11 novembre 1918'), true);
      // l'article ne rattrape pas un autre mot
      assert.strictEqual(gradeAnswer(tranchee, 'les tranchés'), false);
      assert.strictEqual(gradeAnswer(vocab(['armistice']), 'le traité de Versailles'), false);
    });

    it('est exigé quand la réponse attendue l’écrit', () => {
      assert.strictEqual(gradeAnswer(vocab(['la fibre']), 'fibre'), false);
      assert.strictEqual(gradeAnswer(vocab(['la fibre']), 'une fibre'), false);
    });

    it('ne touche ni un article attendu, ni une lettre, ni un nombre', () => {
      assert.strictEqual(gradeAnswer(vocab(['le']), 'la'), false);
      assert.strictEqual(gradeAnswer(vocab(['le']), 'le'), true);
      assert.strictEqual(gradeAnswer(vocab(['A']), 'la A'), false);
      assert.strictEqual(gradeAnswer(vocab(['17']), 'le 17'), false);
      assert.strictEqual(gradeAnswer(vocab(['2/3']), 'les 2/3'), false);
    });

    it('est refusé sans {article}, dans toutes les matières', () => {
      assert.strictEqual(gradeAnswer(vocab(['le'], ''), 'la'), false);
      assert.strictEqual(gradeAnswer(vocab(['ont'], ''), "l'ont"), false);
      assert.strictEqual(gradeAnswer(vocab(['lui'], ''), 'la lui'), false);
      assert.strictEqual(gradeAnswer(vocab(['sonnet', 'un sonnet'], ''), 'le sonnet'), false);
      assert.strictEqual(gradeAnswer(vocab(['sonnet'], ''), 'le sonnet'), false);
    });
  });

  describe('une réponse presque juste, à l’orthographe près', function () {
    const ACCENTS = 'Presque ! Vérifie les accents.';
    const SPELLING = 'Presque ! Vérifie l’orthographe.';

    it('dit de vérifier les accents quand seuls eux diffèrent', () => {
      const tranchee = vocab(['tranchée', 'une tranchée', 'tranchées']);
      for (const v of ['tranchees', 'Tranchees', 'les tranchees']) {
        assert.strictEqual(hint(tranchee, v), ACCENTS, v);
      }
      assert.strictEqual(gradeAnswer(tranchee, 'tranchées'), true);
      assert.strictEqual(gradeAnswer(tranchee, 'TRANCHEES'), true);
      assert.strictEqual(hint(vocab(['Clemenceau']), 'Clémenceau'), ACCENTS);
      assert.strictEqual(hint(vocab(['garçon']), 'garcon'), ACCENTS);
    });

    it('dit de vérifier l’orthographe pour une lettre, un trait d’union ou « oe »', () => {
      const propagande = vocab([
        'propagande',
        'la propagande',
        'bourrage de crâne',
        'le bourrage de crâne',
      ]);
      assert.strictEqual(hint(propagande, 'bourrage de crane'), ACCENTS);
      assert.strictEqual(hint(propagande, 'bourage de crâne'), SPELLING);
      assert.strictEqual(hint(propagande, 'propagnde'), SPELLING);
      const armistice = vocab(['armistice']);
      for (const v of ['armistise', 'armisitce', 'armistices', 'l’armistise']) {
        assert.strictEqual(hint(armistice, v), SPELLING, v);
      }
      assert.strictEqual(hint(vocab(['Versailles']), 'Versailes'), SPELLING);
      assert.strictEqual(hint(vocab(['Clemenceau']), 'Clémanceau'), SPELLING);
      assert.strictEqual(hint(vocab(['Sainte-Hélène']), 'Sainte Hélène'), SPELLING);
      assert.strictEqual(hint(vocab(['Sainte-Hélène']), 'sainte helene'), SPELLING);
      assert.strictEqual(hint(vocab(['tranchée']), 'tarnchée'), SPELLING);
      assert.strictEqual(hint(vocab(['cœur']), 'ceour'), SPELLING);
    });

    it('préfère les accents quand une autre forme diffère d’une lettre', () => {
      // « tranchee » à une lettre de « tranchée », aux accents près de « tranchées »
      assert.strictEqual(hint(vocab(['tranchée', 'tranchées']), 'tranchees'), ACCENTS);
    });

    it('garde l’indice générique pour une autre réponse', () => {
      const armistice = vocab(['armistice']);
      assert.strictEqual(hint(armistice, 'armstise'), null);
      assert.strictEqual(hint(armistice, 'traité de Versailles'), null);
      assert.strictEqual(hint(armistice, 'armistice armistice'), null);
    });

    it('ne compte pas une lettre dans un mot de moins de 5 lettres', () => {
      assert.strictEqual(hint(vocab(['ADN']), 'ARN'), null);
      assert.strictEqual(hint(vocab(['mur de Berlin']), 'mur du Berlin'), null);
      assert.strictEqual(hint(vocab(['lampe A']), 'lampe B'), null);
      assert.strictEqual(hint(vocab(['le chat']), 'les chat'), null);
    });

    it('ne compte jamais un chiffre', () => {
      const date = vocab(['11 novembre 1918']);
      assert.strictEqual(hint(date, '11 novembre 1917'), null);
      assert.strictEqual(hint(date, '11 novembr 1918'), SPELLING);
      assert.strictEqual(hint(vocab(['CO₂']), 'CO₃'), null);
    });

    it('compare telle quelle une forme écrite avec son article', () => {
      assert.strictEqual(hint(vocab(['la fibre']), 'la fibr'), SPELLING);
      assert.strictEqual(hint(vocab(['la fibre']), 'fibre'), null);
    });

    it('sans {presque}, garde l’indice habituel ; avec {accents}, tait les accents', () => {
      assert.strictEqual(hint(vocab(['mangées'], ''), 'mangés'), null);
      assert.strictEqual(hint(vocab(['à'], ''), 'a'), null);
      // les accents se remarquent d'office, sauf quand ils sont l'objet de la question
      assert.strictEqual(hint(vocab(['tranchée'], ''), 'tranchee'), ACCENTS);
      assert.strictEqual(hint(vocab(['où'], 'accents'), 'ou'), null);
      assert.strictEqual(hint(vocab(['mangé'], 'accents'), 'mange'), null);
    });

    it('ne touche ni un nombre, ni une expression, ni une lettre seule, ni une case', () => {
      assert.strictEqual(hint(text(['12,5']), '12,6'), null);
      assert.strictEqual(hint(field('fraction', '3/4'), '3/5'), null);
      assert.strictEqual(nearMissHint(field('expression', '$2x+3$'), '2y+3'), null);
      assert.strictEqual(hint(vocab(['A']), 'B'), null);
      assert.strictEqual(hint(vocab(['é']), 'e'), null);
      const check: Question = { ...vocab(['oui']), kind: 'check', format: 'choix', correct: [0] };
      assert.strictEqual(nearMissHint(check, [1]), null);
      const calc: Question = { ...vocab(['armistice']), kind: 'calc', format: 'calcul' };
      assert.strictEqual(nearMissHint(calc, 'armistise'), null);
      const writing: Question = { ...vocab(['armistice']), kind: 'writing', format: 'rédaction' };
      assert.strictEqual(nearMissHint(writing, 'armistise'), null);
    });
  });

  describe('une question', function () {
    it('est juste si une des formes acceptées correspond', () => {
      assert.strictEqual(gradeAnswer(text(['4,5', '9/2']), '9/2'), true);
      assert.strictEqual(gradeAnswer(text(['4,5']), '5'), false);
    });

    it('est hors note sans entrée dans le corrigé', () => {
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
    const e = calcZone('30 - 2 \\times (4 + 6) \\div 5');
    const A = calcZone('-3 + 4 \\times (-2)');
    const B = calcZone('(-3 + 4) \\times (-2)');
    const fractions = calcZone('\\dfrac{2}{3} + \\dfrac{1}{3} \\times \\dfrac{5}{2}');
    const ok = { correct: true, feedback: null };

    it('accepte des étapes justes, même condensées et sans le résultat', () => {
      assert.deepStrictEqual(grade(e, '30 - 2 * 2'), ok);
      assert.deepStrictEqual(grade(A, '-3 -8'), ok);
      assert.deepStrictEqual(grade(B, '1 * -2'), ok);
      assert.deepStrictEqual(grade(e, '30 − 2×10÷5\n= 30 − 20÷5\n= 30 − 4\n= 26'), ok);
      assert.deepStrictEqual(grade(A, 'A = -3 + (-8)\nA = -11'), ok);
      // un exposant écrit en caractères, avec la barre « formule » ou non
      assert.deepStrictEqual(grade(calcZone('3^2 + 4^2'), '3² + 4² = 9 + 16 = 25'), ok);
      assert.deepStrictEqual(grade(calcZone('5 \\times 10^{-3}'), '5 × 10⁻³ = 5 × 0,001'), ok);
      // l'énoncé recopié en tête, puis des étapes
      assert.deepStrictEqual(grade(A, '-3 + 4 × (-2) = -3 - 8 = -11'), ok);
      // des fractions faites de tête, regroupées ou pas simplifiées
      assert.deepStrictEqual(grade(fractions, '2/3 + 5/6 = 9/6'), ok);
      assert.deepStrictEqual(grade(fractions, 'A = 2/3 + 5/6 = 4/6 + 5/6 = 9/6 = 3/2'), ok);
    });

    it('refuse une égalité fausse, en citant la ligne', () => {
      assert.deepStrictEqual(grade(e, '30 - 20 ÷ 5\n2 × 10 = 30'), {
        correct: false,
        feedback: 'La ligne « 2 × 10 = 30 » est fausse : vérifie-la.',
      });
      assert.strictEqual(grade(A, '-3 + 8 = -11')?.correct, false);
      assert.strictEqual(grade(fractions, '2/3 + 5/6 = 7/9')?.correct, false);
    });

    it('refuse une zone sans étape : le résultat seul, l’énoncé recopié', () => {
      assert.deepStrictEqual(grade(e, '26'), {
        correct: false,
        feedback: 'Écris les étapes de ton calcul, pas seulement le résultat.',
      });
      assert.deepStrictEqual(grade(e, '30 − 2 × (4 + 6) ÷ 5'), {
        correct: false,
        feedback: 'Continue le calcul : recopier l’énoncé ne suffit pas.',
      });
      assert.deepStrictEqual(grade(A, '-3+4*(-2) = -11'), {
        correct: false,
        feedback: 'Écris les étapes entre le calcul de départ et le résultat.',
      });
      // une fraction de la cible se recopie comme au clavier
      assert.deepStrictEqual(grade(fractions, '2/3 + 1/3 * 5/2'), {
        correct: false,
        feedback: 'Continue le calcul : recopier l’énoncé ne suffit pas.',
      });
    });

    it('laisse l’IA trancher ce qu’elle ne sait pas lire', () => {
      // une étape d'une autre valeur : une erreur, ou un calcul posé à part
      assert.strictEqual(grade(e, '4+6=10\n2×10=20\n20÷5=4\n30-4=26'), null);
      assert.strictEqual(grade(A, '1 * -2'), null);
      assert.strictEqual(grade(A, 'je fais 4 fois -2'), null);
      assert.strictEqual(grade(fractions, '1/3 * 5/2 = 5/6\n2/3 + 5/6 = 9/6'), null);
    });

    it('sans cible, ou avec une lettre, laisse la zone à l’IA', () => {
      assert.strictEqual(calcTargetOf({ ...e, target: undefined }), null);
      assert.strictEqual(calcTargetOf(calcZone('5(2x + 3)')), null);
    });
  });

  describe('ce qui manque, montré à l’élève', function () {
    const questions: Question[] = [
      { ref: 'M01-f1-ex4-a', kind: 'calc', required: true, label: 'A=−3+4×(−2)', exercise: 4 },
      { ...text(['-11']), ref: 'M01-f1-ex4-b', exercise: 4 },
      { ...field('expression', '$10x+15$'), ref: 'M01-f1-ex4-d', exercise: 4 },
      { ...text(['26']), ref: 'M01-f1-ex1-f', exercise: 1 },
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

    it('est caché s’il nomme la bonne option d’un choix de l’exercice', () => {
      const choice: Question = {
        ref: 'M01-f1-ex4-c',
        kind: 'check',
        required: true,
        label: 'Le signe du produit',
        format: 'choix',
        single: true,
        options: 2,
        optionNames: ['positif', 'négatif'],
        correct: [1],
        exercise: 4,
      };
      const all = [...questions, choice];
      assert.strictEqual(feedbackFor(calc, byAi('Le produit est NEGATIF.'), all), null);
      // l'autre option, un mot qui la contient, ou un choix d'un autre exercice ne comptent pas
      assert.ok(feedbackFor(calc, byAi('Le produit n’est pas positif.'), all));
      assert.ok(feedbackFor(calc, byAi('Regarde les nombres négatifs.'), all));
      assert.ok(
        feedbackFor(calc, byAi('Le produit est négatif.'), [
          ...questions,
          { ...choice, exercise: 1 },
        ]),
      );
    });

    it('vient de la règle : montré tel quel, même s’il cite la réponse de l’élève', () => {
      const line = 'La ligne « -3 + 8 = -11 » est fausse : vérifie-la.';
      assert.strictEqual(feedbackFor(calc, { feedback: line, graded_by: 'rule' }, questions), line);
    });
  });

  describe('ce que l’IA dit d’une rédaction, montré à l’élève (H01, séance 1003)', function () {
    const checks = ['a', 'b', 'c', 'd', 'e'].map((l): Question => ({
      ref: `H01-f1-ex3-${l}`,
      kind: 'check',
      required: true,
      label: `${l})`,
      exercise: 3,
    }));
    const zone: Question = {
      ref: 'H01-f1-ex3-f',
      kind: 'writing',
      required: true,
      label: 'Corrige ici les phrases fausses :',
      exercise: 3,
    };
    const questions = [...checks, zone];
    const exercise = {
      statement: [
        '## Exercice 3 : Vrai ou faux ?',
        '| a) La Première Guerre mondiale commence en 1916. | ☐ | ☑ |',
        '| c) Dès la fin de 1914, les soldats vivent dans des tranchées. | ☑ | ☐ |',
        '| d) Le génocide des Arméniens est commis par l’Allemagne. | ☐ | ☑ |',
        'Corrige ici les phrases fausses :',
        '[lignes 2]',
      ].join('\n'),
      answerKey: [
        '## Exercice 3 : Vrai ou faux',
        '- d) **Faux** : il est commis par l’**Empire ottoman** (allié de l’Allemagne).',
        'Attendu : les deux phrases fausses réécrites justes, avec **1914** et l’**Empire ottoman**. À revoir : une autre date que **1918**.',
      ].join('\n'),
    };
    const shown = (feedback: string, value = 'la guerre a commencé en 1914', ex = exercise) =>
      feedbackFor(zone, { feedback, graded_by: 'ai', value }, questions, ex);

    it('lit les termes en gras de l’« Attendu », sans ceux de « À revoir »', () => {
      assert.deepStrictEqual(expectedTerms(exercise.answerKey), ['1914', 'empire ottoman']);
    });

    it('cache un retour qui donne un terme attendu que l’élève n’a pas écrit', () => {
      assert.strictEqual(shown('Pense à l’Empire ottoman pour le génocide.'), null);
      // sans casse ni accents
      assert.strictEqual(shown('Pense a l’EMPIRE OTTOMAN.'), null);
    });

    it('montre un retour qui ne cite que ce que l’élève a écrit ou lu dans l’énoncé', () => {
      // l'élève a écrit 1914 lui-même
      assert.strictEqual(
        shown(
          'Ta phrase sur 1914 est bien corrigée ; il en manque une.',
          'la guerre a commencé en 1914',
          {
            ...exercise,
            statement: exercise.statement.replace('Dès la fin de 1914', 'Dès la fin de l’été'),
          },
        ),
        'Ta phrase sur 1914 est bien corrigée ; il en manque une.',
      );
      // « Empire ottoman » écrit par l'élève : le retour ne lui apprend rien
      assert.ok(
        shown(
          'Précise ta phrase sur l’Empire ottoman.',
          'en 1914\nle génocide par l’empire ottoman',
        ),
      );
      // 1914 figure dans l'énoncé (phrase c) : il ne suffit pas à cacher
      assert.ok(shown('Relis la date de 1914.', 'la guerre a commencé en 1915'));
      assert.ok(shown('Une des phrases fausses n’est pas encore corrigée.'));
      assert.ok(shown('Relis la partie du cours sur le génocide des Arméniens.'));
    });

    it('cache un retour qui désigne une phrase ou une case par sa lettre', () => {
      assert.strictEqual(shown('Il manque la correction de la phrase d).'), null);
      assert.strictEqual(shown('Tu as corrigé la phrase a, il en manque une.'), null);
      assert.ok(shown('La phrase a été bien réécrite, il en manque une.'));
      assert.ok(shown('Il manque une phrase à corriger.'));
    });

    it('ne lit que les critères de sa zone, que reçoit l’IA', () => {
      const second: Question = { ...zone, ref: 'H01-f2-ex1-b', label: '2. Décris deux éléments.' };
      // ce que zoneForAi donne pour la zone : ses critères, puis l'explication de l'exercice
      const answerKey = [
        'Critères de cette zone :',
        'Attendu : deux éléments, **donc** une difficulté (**fatigue**, **danger**).',
        '',
        'Explication de l’exercice :',
        '1. Une **photographie** de la **Somme**.',
      ].join('\n');
      assert.deepStrictEqual(expectedTerms(answerKey), ['fatigue', 'danger']);
      const ex = { statement: 'Soldats dans une tranchée.', answerKey };
      const forSecond = (feedback: string) =>
        feedbackFor(second, { feedback, graded_by: 'ai', value: 'x' }, [second], ex);
      assert.strictEqual(forSecond('Pense à la fatigue des soldats.'), null);
      assert.ok(forSecond('Ce document est une photographie : décris ce qu’elle montre.'));
    });

    it('ne change rien sans l’exercice, ni pour un retour de la règle', () => {
      const leak = 'Pense à l’Empire ottoman.';
      assert.strictEqual(feedbackFor(zone, byAi(leak), questions), leak);
      assert.strictEqual(
        feedbackFor(zone, { feedback: leak, graded_by: 'rule' }, questions, exercise),
        leak,
      );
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
