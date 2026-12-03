import assert from 'assert';

import {
  isStudyDay,
  pickNewChapter,
  proposeSession,
  streak,
  weekProgress,
} from '../../../app/features/today/today.rules';
import type { Schedule } from '../../../app/features/today/today.rules';

const ch = (code: string, available = true) => ({ code, available });

const SUBJECTS = [
  { code: 'maths', chapters: [ch('M01'), ch('M02'), ch('M03', false)] },
  { code: 'francais', chapters: [ch('F01'), ch('F02')] },
  { code: 'histoire', chapters: [ch('H01')] },
];

// Lundi 23 novembre 2026 : du lundi au vendredi
const WEEKDAYS: Schedule[] = [{ since: '2026-11-23', days: ['mon', 'tue', 'wed', 'thu', 'fri'] }];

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
});
