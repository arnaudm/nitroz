import { dev } from '@igojs/server';
import assert from 'assert';

import ChapterProgress from '../../app/models/ChapterProgress';
import Follower from '../../app/models/Follower';
import Reward from '../../app/models/Reward';
import StudySchedule from '../../app/models/StudySchedule';
import StudySession from '../../app/models/StudySession';
import User from '../../app/models/User';

dev.test();

const createStudent = () =>
  User.create({
    role: 'student',
    email: 'leo@example.com',
    first_name: 'Léo',
    track: '3eme-2026-2027',
    sounds: true,
    reduced_motion: false,
  });

const createSession = (student_id: number, values = {}) =>
  StudySession.create({
    student_id,
    track: '3eme-2026-2027',
    chapter: 'M01',
    worksheet: 1,
    kind: 'new',
    origin: 'suggested',
    step: 'lesson',
    ...values,
  });

describe('models', function () {
  it('relit les booléens et les jours de séance', async () => {
    const student = await createStudent();
    assert.strictEqual(student.sounds, true);
    assert.strictEqual(student.reduced_motion, false);

    await StudySchedule.create({
      student_id: student.id,
      days: ['mon', 'wed', 'fri'],
      since: new Date(),
    });
    const schedule = await StudySchedule.where({ student_id: student.id }).first();
    assert.deepStrictEqual(schedule?.days, ['mon', 'wed', 'fri']);
  });

  it('refuse une deuxième séance en cours, pas une séance terminée', async () => {
    const student = await createStudent();
    const first = await createSession(student.id);

    await assert.rejects(createSession(student.id, { chapter: 'F01' }));

    await first.update({ finished_at: new Date(), day: new Date() });
    await createSession(student.id, { chapter: 'F01' });
    await createSession(student.id, { chapter: 'H01', abandoned_at: new Date() });
  });

  it('identifie la progression par élève, parcours et chapitre', async () => {
    const student = await createStudent();
    await ChapterProgress.create({
      student_id: student.id,
      track: '3eme-2026-2027',
      chapter: 'M01',
      next_kind: 'worksheet2',
    });

    const progress = await ChapterProgress.where({
      student_id: student.id,
      chapter: 'M01',
    }).first();
    assert.ok(progress);
    await progress.update({ stars: 1 });

    const reloaded = await ChapterProgress.where({ student_id: student.id }).first();
    assert.strictEqual(reloaded?.stars, 1);
  });

  it('efface tout ce qui concerne un élève supprimé, et garde ses récompenses sans parent', async () => {
    const student = await createStudent();
    const parent = await User.create({ role: 'parent', email: 'parent@example.com' });
    await Follower.create({
      student_id: student.id,
      user_id: parent.id,
      email: parent.email,
      invited_as: 'parent',
      consent: true,
      invited_by: student.id,
    });
    const reward = await Reward.create({
      student_id: student.id,
      at_session: 10,
      label: 'Choisir le film du soir',
      created_by: parent.id,
    });

    await User.delete(parent.id);
    assert.strictEqual(await Follower.where({ student_id: student.id }).count(), 0);
    assert.strictEqual((await Reward.find(reward.id))?.created_by, null);

    await createSession(student.id);
    await User.delete(student.id);
    assert.strictEqual(await StudySession.where({ student_id: student.id }).count(), 0);
    assert.strictEqual(await Reward.where({ student_id: student.id }).count(), 0);
  });
});
