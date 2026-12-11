import { dev } from '@igojs/server';
import assert from 'assert';

import ChapterProgress from '../../../app/models/ChapterProgress';
import StudySession from '../../../app/models/StudySession';
import User from '../../../app/models/User';
import { setAsideChapters } from '../../../app/features/today/set-aside.service';
import { proposeSession } from '../../../app/features/today/today.rules';
import {
  SET_ASIDE_MAX_DAYS,
  SET_ASIDE_SESSIONS,
} from '../../../app/features/study-sessions/progress.rules';
import { addDays, parisTodayYmd, toYmd } from '../../../app/shared/dates';

dev.test();

const TRACK = '3eme-2026-2027';
const TODAY = parisTodayYmd();

const createStudent = () =>
  User.create({ role: 'student', email: 'leo@example.com', first_name: 'Léo', track: TRACK });

// Un chapitre mis de côté il y a `daysAgo` jours, après `after` séances terminées
const setAside = (studentId: number, chapter: string, daysAgo: number, after: number) =>
  ChapterProgress.create({
    student_id: studentId,
    track: TRACK,
    chapter,
    stars: 0,
    next_kind: 'retry',
    due_on: new Date(`${addDays(TODAY, SET_ASIDE_MAX_DAYS - daysAgo)}T00:00:00`),
    set_aside_at: new Date(`${addDays(TODAY, -daysAgo)}T00:00:00`),
    set_aside_after: after,
    started_at: new Date(),
  });

// `count` séances terminées, qui font avancer le compteur des 7
const finishSessions = async (studentId: number, count: number) => {
  for (let i = 0; i < count; i++) {
    await StudySession.create({
      student_id: studentId,
      track: TRACK,
      chapter: 'M02',
      worksheet: 1,
      kind: 'new',
      origin: 'suggested',
      step: 'summary',
      started_at: new Date(),
      finished_at: new Date(),
      day: new Date(),
    });
  }
};

const asideNow = async (studentId: number) =>
  setAsideChapters(
    studentId,
    await ChapterProgress.where({ student_id: studentId, track: TRACK }).list(),
    TODAY,
  );

describe('today/set-aside.service', function () {
  it('garde le chapitre de côté tant que les séances manquent', async () => {
    const student = await createStudent();
    await setAside(student.id, 'M01', 2, 0);
    await finishSessions(student.id, SET_ASIDE_SESSIONS - 1);

    assert.deepStrictEqual([...(await asideNow(student.id))], ['M01']);
  });

  it('le rend après sept séances terminées, et efface la marque', async () => {
    const student = await createStudent();
    await setAside(student.id, 'M01', 2, 0);
    await finishSessions(student.id, SET_ASIDE_SESSIONS);

    assert.deepStrictEqual([...(await asideNow(student.id))], []);
    const progress = await ChapterProgress.where({
      student_id: student.id,
      chapter: 'M01',
    }).first();
    assert.strictEqual(progress?.set_aside_at, null);
    assert.strictEqual(progress?.set_aside_after, null);
    // la date du mois tombe avec la marque : sinon le chapitre resterait écarté jusqu'à J+30
    assert.ok(progress?.due_on && toYmd(progress.due_on) <= TODAY, 'le chapitre est de nouveau dû');
  });

  it('le chapitre revenu après sept séances est de nouveau proposé', async () => {
    const student = await createStudent();
    await setAside(student.id, 'M01', 2, 0);
    await finishSessions(student.id, SET_ASIDE_SESSIONS);
    await asideNow(student.id);

    const rows = await ChapterProgress.where({ student_id: student.id, track: TRACK }).list();
    const progress = rows.map((p) => ({
      chapter: p.chapter,
      nextKind: p.next_kind,
      dueOn: p.due_on ? toYmd(p.due_on) : null,
    }));
    const subjects = [{ code: 'maths', chapters: [{ code: 'M01', available: true }] }];

    assert.deepStrictEqual(proposeSession(TODAY, progress, subjects, new Set()), {
      chapter: 'M01',
      kind: 'retry',
    });
  });

  it('le rend le jour où son dueOn, posé à un mois, arrive', async () => {
    const student = await createStudent();
    await setAside(student.id, 'M01', SET_ASIDE_MAX_DAYS, 0);

    assert.deepStrictEqual([...(await asideNow(student.id))], []);
  });

  it('la marque sans repère se replie sur les séances d’aujourd’hui, sans retour immédiat', async () => {
    const student = await createStudent();
    await ChapterProgress.create({
      student_id: student.id,
      track: TRACK,
      chapter: 'M01',
      stars: 0,
      next_kind: 'retry',
      due_on: new Date(`${addDays(TODAY, SET_ASIDE_MAX_DAYS - 2)}T00:00:00`),
      set_aside_at: new Date(`${addDays(TODAY, -2)}T00:00:00`),
      set_aside_after: null,
      started_at: new Date(),
    });

    assert.deepStrictEqual([...(await asideNow(student.id))], ['M01']);
  });
});
