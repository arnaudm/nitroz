import { dev } from '@igojs/server';
import assert from 'assert';

import Follower from '../../../app/models/Follower';
import type { Access } from '../../../app/models/Follower';
import Reward from '../../../app/models/Reward';
import StudySession from '../../../app/models/StudySession';
import User from '../../../app/models/User';

dev.test();

const agent = dev.agent;

const setup = async (access: Access = 'full') => {
  const student = await User.create({
    role: 'student',
    email: 'leo@example.com',
    first_name: 'Léo',
    track: '3eme-2026-2027',
  });
  const adult = await User.create({ role: 'follower', email: 'parent@example.com' });
  await Follower.create({
    student_id: student.id,
    user_id: adult.id,
    email: adult.email!,
    access,
    status: 'accepted',
  });
  // deux séances déjà terminées
  for (let i = 0; i < 2; i++) {
    await StudySession.create({
      student_id: student.id,
      track: '3eme-2026-2027',
      chapter: 'M01',
      worksheet: 1,
      kind: 'new',
      origin: 'suggested',
      step: 'summary',
      finished_at: new Date(),
      day: new Date(),
    });
  }
  return { student, adult };
};

describe('api/rewards', function () {
  describe('GET /api/rewards', function () {
    it('liste les récompenses à venir et atteintes de chaque élève suivi en complet', async () => {
      const { student, adult } = await setup();
      await Reward.create({ student_id: student.id, label: 'Un film', at_session: 9 });
      await Reward.create({
        student_id: student.id,
        label: 'Une sortie',
        at_session: 2,
        reached_at: new Date(),
      });

      const res = await agent.get('/api/rewards', { session: { userId: adult.id } });

      assert.strictEqual(res.statusCode, 200);
      const [leo] = res.data.students;
      assert.deepStrictEqual(leo.student, { id: student.id, firstName: 'Léo' });
      assert.strictEqual(leo.sessionsDone, 2);
      assert.deepStrictEqual(
        leo.upcoming.map((r: { label: string; sessionsLeft: number }) => [r.label, r.sessionsLeft]),
        [['Un film', 7]],
      );
      assert.strictEqual(leo.reached[0].label, 'Une sortie');
      assert.strictEqual(leo.reached[0].given, false);
    });

    it('ne montre rien en encouragement', async () => {
      const { adult } = await setup('encouragement');

      const res = await agent.get('/api/rewards', { session: { userId: adult.id } });

      assert.deepStrictEqual(res.data.students, []);
    });

    it('répond 403 à un élève', async () => {
      const { student } = await setup();

      const res = await agent.get('/api/rewards', { session: { userId: student.id } });

      assert.strictEqual(res.statusCode, 403);
    });

    it('répond 401 sans session', async () => {
      const res = await agent.get('/api/rewards');

      assert.strictEqual(res.statusCode, 401);
    });
  });

  describe('POST /api/rewards', function () {
    it('prévoit une récompense au bout de N séances à partir d’aujourd’hui', async () => {
      const { student, adult } = await setup();

      const res = await agent.post('/api/rewards', {
        session: { userId: adult.id },
        body: { studentId: student.id, label: ' Choisir le film du soir ', sessions: 5 },
      });

      assert.strictEqual(res.statusCode, 204);
      const reward = await Reward.first();
      assert.strictEqual(reward?.label, 'Choisir le film du soir');
      assert.strictEqual(reward?.at_session, 7);
      assert.strictEqual(reward?.created_by, adult.id);
    });

    it('refuse un libellé vide ou trop long, et un nombre de séances hors liste', async () => {
      const { student, adult } = await setup();

      const res = await agent.post('/api/rewards', {
        session: { userId: adult.id },
        body: { studentId: student.id, label: 'x'.repeat(61), sessions: 7 },
      });

      assert.strictEqual(res.statusCode, 400);
      assert.deepStrictEqual(res.data.errors.map((e: { path: string }) => e.path).toSorted(), [
        'label',
        'sessions',
      ]);
    });

    it('répond 403 en encouragement', async () => {
      const { student, adult } = await setup('encouragement');

      const res = await agent.post('/api/rewards', {
        session: { userId: adult.id },
        body: { studentId: student.id, label: 'Un film', sessions: 5 },
      });

      assert.strictEqual(res.statusCode, 403);
      assert.strictEqual(await Reward.count(), 0);
    });
  });

  describe('DELETE /api/rewards/:id', function () {
    it('retire une récompense à venir', async () => {
      const { student, adult } = await setup();
      const reward = await Reward.create({
        student_id: student.id,
        label: 'Un film',
        at_session: 9,
      });

      const res = await agent.delete(`/api/rewards/${reward.id}`, {
        session: { userId: adult.id },
      });

      assert.strictEqual(res.statusCode, 204);
      assert.strictEqual(await Reward.count(), 0);
    });

    it('garde une récompense atteinte', async () => {
      const { student, adult } = await setup();
      const reward = await Reward.create({
        student_id: student.id,
        label: 'Un film',
        at_session: 1,
        reached_at: new Date(),
      });

      const res = await agent.delete(`/api/rewards/${reward.id}`, {
        session: { userId: adult.id },
      });

      assert.strictEqual(res.statusCode, 409);
    });

    it('répond 404 pour une récompense inconnue', async () => {
      const { adult } = await setup();

      const res = await agent.delete('/api/rewards/999999', { session: { userId: adult.id } });

      assert.strictEqual(res.statusCode, 404);
    });

    it('répond 403 à un adulte qui ne suit pas l’élève', async () => {
      const { student } = await setup();
      const reward = await Reward.create({
        student_id: student.id,
        label: 'Un film',
        at_session: 9,
      });
      const other = await User.create({ role: 'follower', email: 'autre@example.com' });

      const res = await agent.delete(`/api/rewards/${reward.id}`, {
        session: { userId: other.id },
      });

      assert.strictEqual(res.statusCode, 403);
    });

    it('refuse un identifiant qui n’est pas un nombre', async () => {
      const { adult } = await setup();

      const res = await agent.delete('/api/rewards/abc', { session: { userId: adult.id } });

      assert.strictEqual(res.statusCode, 400);
    });
  });

  describe('POST /api/rewards/:id/given', function () {
    it('note qu’une récompense atteinte a été donnée', async () => {
      const { student, adult } = await setup();
      const reward = await Reward.create({
        student_id: student.id,
        label: 'Un film',
        at_session: 1,
        reached_at: new Date(),
      });

      const res = await agent.post(`/api/rewards/${reward.id}/given`, {
        session: { userId: adult.id },
      });

      assert.strictEqual(res.statusCode, 204);
      assert.ok((await Reward.find(reward.id))?.given_at);
    });

    it('refuse une récompense pas encore atteinte', async () => {
      const { student, adult } = await setup();
      const reward = await Reward.create({
        student_id: student.id,
        label: 'Un film',
        at_session: 9,
      });

      const res = await agent.post(`/api/rewards/${reward.id}/given`, {
        session: { userId: adult.id },
      });

      assert.strictEqual(res.statusCode, 409);
    });
  });
});
