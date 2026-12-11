import assert from 'assert';

import { liftChapters, raisedChapters } from '../../../app/features/placement/placement.rules';
import type {
  ExerciseDiagnostic,
  GradedAnswer,
} from '../../../app/features/placement/placement.rules';

const EXERCISES: ExerciseDiagnostic[] = [
  { number: 1, chapter: 'M0a', budgetMs: 5000 },
  { number: 2, chapter: 'M0b', budgetMs: 8000 },
  { number: 3, chapter: 'M03' },
  { number: 4 },
];

const answer = (exercise: number, correct: boolean | null, responseMs: number | null = null) =>
  ({ exercise, correct, responseMs }) satisfies GradedAnswer;

describe('placement.rules', function () {
  describe('chapitres remontés', function () {
    it('ne remonte rien quand tout est juste et dans le temps', function () {
      const raised = raisedChapters(EXERCISES, [
        answer(1, true, 2000),
        answer(2, true, 3000),
        answer(3, true),
      ]);
      assert.deepStrictEqual(raised, []);
    });

    it('remonte le chapitre d’un exercice raté deux fois', function () {
      const raised = raisedChapters(EXERCISES, [answer(1, false, 1000), answer(1, false, 1000)]);
      assert.deepStrictEqual(raised, [{ exercise: 1, chapter: 'M0a', cause: 'missed' }]);
    });

    it('ne remonte rien pour une seule réponse à revoir : une étourderie n’est pas une lacune', function () {
      const raised = raisedChapters(EXERCISES, [answer(1, false, 1000), answer(1, true, 1000)]);
      assert.deepStrictEqual(raised, []);
    });

    it('remonte le chapitre d’un exercice à une seule question, ratée', function () {
      const exercises: ExerciseDiagnostic[] = [{ number: 1, chapter: 'M0a', budgetMs: 5000 }];
      const raised = raisedChapters(exercises, [answer(1, false, 1000)]);
      assert.deepStrictEqual(raised, [{ exercise: 1, chapter: 'M0a', cause: 'missed' }]);
    });

    it('remonte le chapitre de deux réponses justes mais trop lentes', function () {
      const raised = raisedChapters(EXERCISES, [answer(1, true, 9000), answer(1, true, 9000)]);
      assert.deepStrictEqual(raised, [{ exercise: 1, chapter: 'M0a', cause: 'slow' }]);
    });

    it('ne remonte rien pour une seule réponse lente', function () {
      const raised = raisedChapters(EXERCISES, [answer(1, true, 9000), answer(1, true, 100)]);
      assert.deepStrictEqual(raised, []);
    });

    it('« à revoir » l’emporte sur « trop lent »', function () {
      const raised = raisedChapters(EXERCISES, [
        answer(1, false, 9000),
        answer(1, false, 9000),
        answer(1, true, 9000),
      ]);
      assert.deepStrictEqual(raised, [{ exercise: 1, chapter: 'M0a', cause: 'missed' }]);
    });

    it('ne juge pas la vitesse sans budget déclaré', function () {
      const raised = raisedChapters(EXERCISES, [answer(3, true, 600_000)]);
      assert.deepStrictEqual(raised, []);
    });

    it('ignore une réponse que la règle n’a pas su corriger', function () {
      const raised = raisedChapters(EXERCISES, [answer(1, null, 99_000)]);
      assert.deepStrictEqual(raised, []);
    });

    it('ne remonte rien pour un exercice sans chapitre déclaré', function () {
      const raised = raisedChapters(EXERCISES, [answer(4, false), answer(4, false)]);
      assert.deepStrictEqual(raised, []);
    });

    it('ne remonte un même chapitre qu’une fois, à sa première cause', function () {
      const exercises: ExerciseDiagnostic[] = [
        { number: 1, chapter: 'M0a', budgetMs: 5000 },
        { number: 2, chapter: 'M0a', budgetMs: 5000 },
      ];
      const raised = raisedChapters(exercises, [
        answer(1, true, 9000),
        answer(1, true, 9000),
        answer(2, false),
      ]);
      assert.deepStrictEqual(raised, [{ exercise: 1, chapter: 'M0a', cause: 'slow' }]);
    });

    it('garde l’ordre des exercices', function () {
      const raised = raisedChapters(EXERCISES, [
        answer(2, false),
        answer(2, false),
        answer(1, false),
        answer(1, false),
      ]);
      assert.deepStrictEqual(
        raised.map((r) => r.chapter),
        ['M0a', 'M0b'],
      );
    });
  });

  describe('chapitres remontés en tête', function () {
    const subjects = [
      {
        code: 'maths',
        chapters: [{ code: 'M01' }, { code: 'M0a' }, { code: 'M02' }, { code: 'M0b' }],
      },
      { code: 'francais', chapters: [{ code: 'F01' }, { code: 'F02' }] },
    ];

    it('garde l’ordre du programme sans bilan passé', function () {
      const lifted = liftChapters(subjects, new Map(), new Set());
      assert.deepStrictEqual(
        lifted[0]!.chapters.map((c) => c.code),
        ['M01', 'M02'],
      );
      assert.deepStrictEqual(lifted[1], subjects[1]);
    });

    it('remonte les chapitres en gardant leur ordre relatif', function () {
      const lifted = liftChapters(subjects, new Map([['maths', ['M0b', 'M0a']]]), new Set());
      assert.deepStrictEqual(
        lifted[0]!.chapters.map((c) => c.code),
        ['M0a', 'M0b', 'M01', 'M02'],
      );
    });

    it('ne touche pas aux matières sans chapitre remonté', function () {
      const lifted = liftChapters(subjects, new Map([['maths', ['M0a']]]), new Set());
      assert.deepStrictEqual(lifted[1], subjects[1]);
    });

    it('ignore un chapitre remonté absent de la matière', function () {
      const lifted = liftChapters(subjects, new Map([['maths', ['Z99']]]), new Set());
      assert.deepStrictEqual(
        lifted[0]!.chapters.map((c) => c.code),
        ['M01', 'M02'],
      );
    });
  });

  describe('chapitres de rattrapage', function () {
    const subjects = [
      {
        code: 'maths',
        chapters: [{ code: 'M0a' }, { code: 'M0b' }, { code: 'M0c' }, { code: 'M01' }],
      },
      {
        code: 'francais',
        chapters: [{ code: 'F0a' }, { code: 'F0b' }, { code: 'F01' }],
      },
    ];

    it('vaut pour toutes les matières, pas seulement les maths', function () {
      const lifted = liftChapters(subjects, new Map([['francais', ['F0b']]]), new Set());
      assert.deepStrictEqual(
        lifted[1]!.chapters.map((c) => c.code),
        ['F0b', 'F01'],
      );
      assert.deepStrictEqual(
        lifted[0]!.chapters.map((c) => c.code),
        ['M01'],
      );
    });

    it('ne propose aucun rattrapage quand le bilan n’en a remonté aucun', function () {
      const lifted = liftChapters(subjects, new Map(), new Set());
      assert.deepStrictEqual(
        lifted[0]!.chapters.map((c) => c.code),
        ['M01'],
      );
    });

    it('ne propose que le rattrapage remonté, pas ses voisins', function () {
      const lifted = liftChapters(subjects, new Map([['maths', ['M0b']]]), new Set());
      assert.deepStrictEqual(
        lifted[0]!.chapters.map((c) => c.code),
        ['M0b', 'M01'],
      );
    });

    it('garde un rattrapage déjà commencé, même non remonté', function () {
      const lifted = liftChapters(subjects, new Map(), new Set(['M0c']));
      assert.deepStrictEqual(
        lifted[0]!.chapters.map((c) => c.code),
        ['M0c', 'M01'],
      );
    });

    it('ne touche pas aux chapitres du programme', function () {
      const lifted = liftChapters(
        [{ code: 'maths', chapters: [{ code: 'M01' }, { code: 'M02' }] }],
        new Map(),
        new Set(),
      );
      assert.deepStrictEqual(
        lifted[0]!.chapters.map((c) => c.code),
        ['M01', 'M02'],
      );
    });
  });
});
