import assert from 'assert';

import {
  isStudyDay,
  pickNewChapter,
  proposeExtraSession,
  proposeSession,
  streak,
  weekProgress,
} from '../../../app/features/today/today.rules';
import type { Schedule } from '../../../app/features/today/today.rules';
import { SimulatedStudent, THIRD_GRADE } from '../../support/simulation';

const ch = (code: string, available = true) => ({ code, available });

const SUBJECTS = [
  { code: 'maths', chapters: [ch('M01'), ch('M02'), ch('M03', false)] },
  { code: 'francais', chapters: [ch('F01'), ch('F02')] },
  { code: 'histoire', chapters: [ch('H01')] },
];

// Lundi 23 novembre 2026 : du lundi au vendredi
const WEEKDAYS: Schedule[] = [{ since: '2026-11-23', days: ['mon', 'tue', 'wed', 'thu', 'fri'] }];

// Du lundi au vendredi, à partir d'un jour donné
const WEEKDAYS_FROM = (since: string): Schedule[] => [
  { since, days: ['mon', 'tue', 'wed', 'thu', 'fri'] },
];

describe('today.rules', function () {
  describe('nouveau chapitre', function () {
    it('commence par les maths, la première matière qui pèse le plus', () => {
      assert.strictEqual(pickNewChapter(SUBJECTS, new Set(), new Set()), 'M01');
    });

    it('va vers la matière la plus en retard sur sa part', () => {
      // 2 chapitres de maths commencés : le français est en retard
      assert.strictEqual(pickNewChapter(SUBJECTS, new Set(['M01', 'M02']), new Set()), 'F01');
    });

    it('ne propose qu’un chapitre dont les fiches sont écrites', () => {
      const started = new Set(['M01', 'M02', 'F01', 'F02', 'H01']);
      assert.strictEqual(pickNewChapter(SUBJECTS, started, new Set()), null);
    });

    it('saute les chapitres déjà proposés aujourd’hui', () => {
      assert.strictEqual(pickNewChapter(SUBJECTS, new Set(), new Set(['M01'])), 'M02');
    });
  });

  describe('séance proposée', function () {
    it('propose d’abord ce qui est dû, le plus ancien en premier', () => {
      const progress = [
        { chapter: 'F01', nextKind: 'worksheet2' as const, dueOn: '2026-11-24' },
        { chapter: 'M01', nextKind: 'retry' as const, dueOn: '2026-11-22' },
        { chapter: 'H01', nextKind: 'review' as const, dueOn: '2026-11-30' },
      ];

      assert.deepStrictEqual(proposeSession('2026-11-24', progress, SUBJECTS, new Set()), {
        chapter: 'M01',
        kind: 'retry',
      });
      assert.deepStrictEqual(proposeSession('2026-11-24', progress, SUBJECTS, new Set(['M01'])), {
        chapter: 'F01',
        kind: 'worksheet2',
      });
    });

    it('ne propose pas un chapitre mis de côté : son dueOn est au mois (US-62)', () => {
      const progress = [
        { chapter: 'M01', nextKind: 'retry' as const, dueOn: '2026-12-24' },
        { chapter: 'F01', nextKind: 'worksheet2' as const, dueOn: '2026-11-24' },
      ];

      assert.deepStrictEqual(proposeSession('2026-11-24', progress, SUBJECTS, new Set()), {
        chapter: 'F01',
        kind: 'worksheet2',
      });
    });

    it('le reprend quand il est revenu : son dueOn est retombé à aujourd’hui', () => {
      const progress = [{ chapter: 'M01', nextKind: 'retry' as const, dueOn: '2026-11-24' }];

      assert.deepStrictEqual(proposeSession('2026-11-24', progress, SUBJECTS, new Set()), {
        chapter: 'M01',
        kind: 'retry',
      });
    });

    it('à date égale, suit l’ordre des matières puis celui des chapitres', () => {
      const progress = [
        { chapter: 'H01', nextKind: 'worksheet2' as const, dueOn: '2026-11-24' },
        { chapter: 'F02', nextKind: 'worksheet2' as const, dueOn: '2026-11-24' },
        { chapter: 'F01', nextKind: 'retry' as const, dueOn: '2026-11-24' },
        { chapter: 'M02', nextKind: 'worksheet2' as const, dueOn: '2026-11-24' },
      ];

      const order = [];
      const taken = new Set<string>();
      for (let i = 0; i < progress.length; i++) {
        const next = proposeSession('2026-11-24', progress, SUBJECTS, taken)!;
        order.push(next.chapter);
        taken.add(next.chapter);
      }
      assert.deepStrictEqual(order, ['M02', 'F01', 'F02', 'H01']);
    });

    it('ne change pas la 2e séance du jour quand la 1re est faite', () => {
      // le matin : M01 en 1re carte ; le soir : M01 terminé, sa feuille 2 due plus tard
      const morning = proposeSession('2026-11-24', [], SUBJECTS, new Set(['M01']));
      const evening = proposeSession(
        '2026-11-24',
        [{ chapter: 'M01', nextKind: 'worksheet2' as const, dueOn: '2026-11-26' }],
        SUBJECTS,
        new Set(['M01']),
      );

      assert.deepStrictEqual(morning, { chapter: 'F01', kind: 'new' });
      assert.deepStrictEqual(evening, morning);
    });

    it('propose un nouveau chapitre quand rien n’est dû', () => {
      // M01 commencé : les maths ont leur part, le français est en retard
      const progress = [{ chapter: 'M01', nextKind: 'review' as const, dueOn: '2026-12-01' }];

      assert.deepStrictEqual(proposeSession('2026-11-24', progress, SUBJECTS, new Set()), {
        chapter: 'F01',
        kind: 'new',
      });
    });

    it('ne repropose pas un chapitre maîtrisé', () => {
      const progress = [{ chapter: 'M01', nextKind: null, dueOn: null }];

      assert.strictEqual(
        proposeSession('2026-11-24', progress, SUBJECTS, new Set())?.chapter,
        'F01',
      );
    });
  });

  describe('la séance en plus', function () {
    it('propose la même chose que les séances du jour quand rien n’est à placer', () => {
      const taken = new Set(['M01', 'F01']);

      assert.deepStrictEqual(
        proposeExtraSession('2026-11-24', [], SUBJECTS, taken, null),
        proposeSession('2026-11-24', [], SUBJECTS, taken),
      );
    });

    it('saute les chapitres déjà travaillés aujourd’hui', () => {
      assert.strictEqual(
        proposeExtraSession('2026-11-24', [], SUBJECTS, new Set(['M01', 'M02']), null)?.chapter,
        'F01',
      );
    });

    it('n’est jamais dans une matière dont le bilan d’entrée reste à passer', () => {
      // les maths pèsent le plus : sans le bilan à passer, M01 serait proposé
      assert.strictEqual(
        proposeExtraSession('2026-11-24', [], SUBJECTS, new Set(), 'maths')?.chapter,
        'F01',
      );
    });

    it('écarte la matière à placer sans fausser l’équilibrage des autres', () => {
      // deux chapitres de français commencés : l'histoire passe devant, maths écartées
      const started = [
        { chapter: 'F01', nextKind: null, dueOn: null },
        { chapter: 'F02', nextKind: null, dueOn: null },
      ];

      assert.strictEqual(
        proposeExtraSession('2026-11-24', started, SUBJECTS, new Set(), 'maths')?.chapter,
        'H01',
      );
    });

    // `subjectToPlace` ne nomme qu'une matière dont aucun chapitre n'est commencé
    // (`placement.service.ts`) : si cet invariant tombe, le chapitre dû passerait le filtre
    // du catalogue et la route le refuserait en 409
    it('écarte la matière à placer même quand un de ses chapitres serait dû', () => {
      const progress = [{ chapter: 'M01', nextKind: 'retry' as const, dueOn: '2026-11-20' }];

      assert.deepStrictEqual(
        proposeExtraSession('2026-11-24', progress, SUBJECTS, new Set(), 'maths'),
        { chapter: 'F01', kind: 'new' },
      );
    });

    it('ne propose pas un chapitre mis de côté, dont l’échéance est au mois', () => {
      const progress = [{ chapter: 'M01', nextKind: 'retry' as const, dueOn: '2026-12-24' }];

      assert.deepStrictEqual(
        proposeExtraSession('2026-11-24', progress, SUBJECTS, new Set(), null),
        { chapter: 'F01', kind: 'new' },
      );
    });

    it('ne propose rien quand il ne reste rien à travailler', () => {
      const taken = new Set(['M01', 'M02', 'F01', 'F02', 'H01']);

      assert.strictEqual(proposeExtraSession('2026-11-24', [], SUBJECTS, taken, null), null);
    });
  });

  describe('jours de révision', function () {
    it('suit le choix le plus récent, sans changer le passé', () => {
      const schedules: Schedule[] = [
        ...WEEKDAYS,
        { since: '2026-11-30', days: ['mon', 'wed', 'fri'] },
      ];

      assert.strictEqual(isStudyDay(schedules, '2026-11-24'), true);
      assert.strictEqual(isStudyDay(schedules, '2026-12-01'), false);
      assert.strictEqual(isStudyDay(schedules, '2026-11-22'), false);
    });
  });

  describe('la semaine', function () {
    it('compte deux séances par jour de révision, depuis le premier jour choisi', () => {
      // inscrit le mercredi 25 : mercredi, jeudi, vendredi
      const schedules: Schedule[] = [{ since: '2026-11-25', days: WEEKDAYS[0].days }];

      assert.deepStrictEqual(
        weekProgress('2026-11-26', schedules, ['2026-11-25', '2026-11-25', '2026-11-26']),
        { done: 3, planned: 6 },
      );
    });

    it('repart de zéro le lundi', () => {
      assert.deepStrictEqual(weekProgress('2026-11-30', WEEKDAYS, ['2026-11-27']), {
        done: 0,
        planned: 10,
      });
    });
  });

  describe('la série', function () {
    it('compte les jours de révision avec une séance terminée', () => {
      const s = streak('2026-11-26', WEEKDAYS, ['2026-11-23', '2026-11-24', '2026-11-25']);

      assert.strictEqual(s.days, 3);
      assert.strictEqual(s.missesLeft, 2);
      assert.deepStrictEqual(
        s.week.map((d) => d.state),
        ['done', 'done', 'done', 'upcoming', 'upcoming', 'rest', 'rest'],
      );
      assert.strictEqual(s.week[3].today, true);
    });

    it('tient deux jours manqués par semaine, pas un troisième', () => {
      // lundi fait, mardi et mercredi manqués, jeudi fait : la série tient
      const held = streak('2026-11-27', WEEKDAYS, ['2026-11-23', '2026-11-26']);
      assert.strictEqual(held.days, 2);
      assert.strictEqual(held.missesLeft, 0);

      // lundi fait, mardi, mercredi et jeudi manqués : remise à zéro jeudi
      const broken = streak('2026-11-27', WEEKDAYS, ['2026-11-23']);
      assert.strictEqual(broken.days, 0);
      assert.strictEqual(broken.week[3].state, 'broken');
    });

    it('ne compte pas les jours de repos comme manqués', () => {
      // vendredi fait, samedi et dimanche de repos, lundi fait
      const s = streak('2026-11-30', WEEKDAYS, ['2026-11-27', '2026-11-30']);

      assert.strictEqual(s.days, 2);
      assert.strictEqual(s.missesLeft, 2);
    });

    it('dit quand un jour manqué hier n’a pas cassé la série', () => {
      const s = streak('2026-11-25', WEEKDAYS, ['2026-11-23']);

      assert.strictEqual(s.savedYesterday, true);
      assert.strictEqual(s.missesLeft, 1);
    });

    it('commence à zéro', () => {
      const s = streak('2026-11-24', [{ since: '2026-11-24', days: ['tue'] }], []);

      assert.strictEqual(s.days, 0);
      assert.strictEqual(s.week[1].state, 'upcoming');
      assert.strictEqual(s.week[0].state, 'rest');
    });
  });

  // Séances du jour, semaine et série : la première semaine de Léo, puis les cas de la série
  describe('les exemples des règles métier', function () {
    const CASES: [string, string, string[], string, number, number][] = [
      [
        'trois jours faits',
        '2026-11-30',
        ['2026-11-30', '2026-12-01', '2026-12-02'],
        '2026-12-03',
        3,
        2,
      ],
      ['deux jours manqués', '2026-11-30', ['2026-11-30', '2026-12-03'], '2026-12-04', 2, 0],
      ['série cassée', '2026-11-30', ['2026-11-30'], '2026-12-04', 0, 0],
      ['le jour d’après', '2026-11-30', ['2026-11-30', '2026-12-04'], '2026-12-05', 1, 0],
      ['le week-end', '2026-12-04', ['2026-12-04', '2026-12-07'], '2026-12-07', 2, 2],
      [
        'à cheval sur deux semaines',
        '2026-11-30',
        ['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-09'],
        '2026-12-09',
        4,
        0,
      ],
      [
        'un jour de repos travaillé',
        '2026-12-04',
        ['2026-12-04', '2026-12-05', '2026-12-07'],
        '2026-12-07',
        3,
        2,
      ],
    ];
    for (const [name, since, done, today, days, missesLeft] of CASES) {
      it(`la série : ${name}`, () => {
        const s = streak(today, WEEKDAYS_FROM(since), done);

        assert.deepStrictEqual([s.days, s.missesLeft], [days, missesLeft]);
      });
    }

    it('la première semaine de Léo', () => {
      const leo = new SimulatedStudent(THIRD_GRADE, WEEKDAYS_FROM('2026-11-30'));
      // [jour, proposées au matin, ce qu'il fait (chapitre, réussie), semaine le soir, série le soir]
      const WEEK: [string, string[], [string, boolean][], string, number][] = [
        [
          '2026-11-30',
          ['M01 new', 'F01 new'],
          [
            ['M01', true],
            ['F01', true],
          ],
          '2/10',
          1,
        ],
        [
          '2026-12-01',
          ['H01 new', 'G01 new'],
          [
            ['H01', true],
            ['G01', false],
          ],
          '4/10',
          2,
        ],
        [
          '2026-12-02',
          ['M01 worksheet2', 'F01 worksheet2'],
          [
            ['M01', true],
            ['F01', true],
          ],
          '6/10',
          3,
        ],
        ['2026-12-03', ['G01 retry', 'H01 worksheet2'], [['G01', true]], '7/10', 4],
        ['2026-12-04', ['H01 worksheet2', 'M02 new'], [], '7/10', 4],
        ['2026-12-05', ['H01 worksheet2', 'G01 worksheet2'], [['H01', true]], '8/10', 5],
        ['2026-12-06', ['G01 worksheet2', 'M02 new'], [], '8/10', 5],
        [
          '2026-12-07',
          ['G01 worksheet2', 'M02 new'],
          [
            ['G01', true],
            ['M02', true],
          ],
          '2/10',
          6,
        ],
      ];

      for (const [day, proposed, done, week, days] of WEEK) {
        const morning = leo.proposals(day);
        assert.deepStrictEqual(
          morning.map((p) => `${p.chapter} ${p.kind}`),
          proposed,
          `proposées le ${day}`,
        );
        for (const [chapter, passed] of done) {
          leo.finish(day, chapter, passed);
        }
        // la 2e carte ne change pas quand la 1re est faite
        if (done.length === 1) {
          assert.deepStrictEqual(leo.proposals(day, new Set([done[0][0]])), [morning[1]]);
        }
        const w = leo.week(day);
        assert.strictEqual(`${w.done}/${w.planned}`, week, `semaine le ${day}`);
        assert.strictEqual(leo.streak(day), days, `série le ${day}`);
      }
    });
  });
});
