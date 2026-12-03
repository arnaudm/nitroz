import { dev } from '@igojs/server';
import assert from 'assert';

import { teamOf } from '../../../app/features/team/team.service';
import Friendship from '../../../app/models/Friendship';
import StudySchedule from '../../../app/models/StudySchedule';
import StudySession from '../../../app/models/StudySession';
import User from '../../../app/models/User';

dev.test();

const agent = dev.agent;

let n = 0;
const createStudent = async (firstName: string) => {
  const student = await User.create({
    role: 'student',
    email: `eleve${++n}@example.com`,
    first_name: firstName,
    avatar: 'fox',
    track: '3eme-2026-2027',
  });
  await StudySchedule.create({
    student_id: student.id,
    days: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'],
    since: new Date('2026-11-23T00:00:00Z'),
  });
  return student;
};

const befriend = (a: number, b: number) =>
  Friendship.create({ student_id: Math.min(a, b), friend_id: Math.max(a, b) });

// Une séance terminée un jour donné, réussie ou non
const finished = (studentId: number, day: string) =>
  StudySession.create({
    student_id: studentId,
    track: '3eme-2026-2027',
    chapter: 'M01',
    worksheet: 1,
    kind: 'new',
    origin: 'suggested',
    step: 'summary',
    finished_at: new Date(`${day}T17:00:00Z`),
    day: new Date(`${day}T00:00:00Z`),
  });

// Mercredi 2 décembre 2026, à midi à Paris
const WEDNESDAY = new Date('2026-12-02T11:00:00Z');

describe('api/team', function () {
  describe('la semaine de chacun', function () {
    it('met ma carte d’abord, puis mes amis par prénom, et seulement ce qu’ils ont fait', async () => {
      const leo = await createStudent('Léo');
      const zoe = await createStudent('Zoé');
      const malik = await createStudent('Malik');
      await befriend(leo.id, zoe.id);
      await befriend(leo.id, malik.id);
      // Zoé : 3 séances lundi, rien depuis
      for (let i = 0; i < 3; i++) {
        await finished(zoe.id, '2026-11-30');
      }
      // Malik : dimanche, lundi, mardi
      for (const day of ['2026-11-29', '2026-11-30', '2026-12-01']) {
        await finished(malik.id, day);
      }
      // Léo : une séance aujourd'hui, une série d'un jour
      await finished(leo.id, '2026-12-02');
      // une séance lancée, pas terminée, ne compte pas
      await StudySession.create({
        student_id: zoe.id,
        track: '3eme-2026-2027',
        chapter: 'F01',
        worksheet: 1,
        kind: 'new',
        origin: 'suggested',
        step: 'worksheet',
      });

      const team = await teamOf((await User.find(leo.id))!, WEDNESDAY);

      assert.strictEqual(team.today, '2026-12-02');
      assert.deepStrictEqual(
        team.cards.map((c) => [c.firstName, c.sessions, c.days, c.streak]),
        [
          ['Léo', 1, [false, false, true, false, false, false, false], null],
          ['Malik', 2, [true, true, false, false, false, false, false], 3],
          ['Zoé', 3, [true, false, false, false, false, false, false], null],
        ],
      );
      assert.strictEqual(team.cards[0].id, null);
    });

    it('garde l’ordre de la plus ancienne amitié entre deux prénoms égaux', async () => {
      const leo = await createStudent('Léo');
      const first = await createStudent('Inès');
      const second = await createStudent('Inès');
      await befriend(leo.id, second.id);
      const older = await Friendship.where({}).first();
      await befriend(leo.id, first.id);

      const team = await teamOf((await User.find(leo.id))!, WEDNESDAY);

      assert.strictEqual(team.cards[1].id, older!.id);
    });

    it('repart de zéro le lundi', async () => {
      const leo = await createStudent('Léo');
      const zoe = await createStudent('Zoé');
      await befriend(leo.id, zoe.id);
      await finished(zoe.id, '2026-12-05');
      await finished(zoe.id, '2026-12-06');

      const monday = await teamOf((await User.find(leo.id))!, new Date('2026-12-07T11:00:00Z'));

      assert.strictEqual(monday.cards[1].sessions, 0);
      assert.deepStrictEqual(monday.cards[1].days, Array(7).fill(false));
      // la série court encore : aujourd'hui n'est pas fini
      assert.strictEqual(monday.cards[1].streak, 2);
    });
  });

  describe('GET /api/team', function () {
    it('ne renvoie de chaque carte que l’amitié, le prénom, l’avatar et la semaine', async () => {
      const leo = await createStudent('Léo');
      const zoe = await createStudent('Zoé');
      const friendship = await befriend(leo.id, zoe.id);

      const res = await agent.get('/api/team', { session: { userId: leo.id } });

      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.data.cards.length, 2);
      assert.deepStrictEqual(Object.keys(res.data.cards[1]).toSorted(), [
        'avatar',
        'days',
        'firstName',
        'id',
        'sessions',
        'streak',
      ]);
      assert.strictEqual(res.data.cards[1].id, friendship.id);
    });

    it('ne montre plus un ami retiré, ni un compte supprimé', async () => {
      const leo = await createStudent('Léo');
      const zoe = await createStudent('Zoé');
      const malik = await createStudent('Malik');
      const friendship = await befriend(leo.id, zoe.id);
      await befriend(leo.id, malik.id);

      await agent.delete(`/api/friends/${friendship.id}`, { session: { userId: zoe.id } });
      await agent.delete('/api/accounts/me', { session: { userId: malik.id } });
      const res = await agent.get('/api/team', { session: { userId: leo.id } });

      assert.deepStrictEqual(
        res.data.cards.map((c: { firstName: string }) => c.firstName),
        ['Léo'],
      );
    });

    it('répond 403 à un adulte', async () => {
      const adult = await User.create({ role: 'follower', email: 'parent@example.com' });

      const res = await agent.get('/api/team', { session: { userId: adult.id } });

      assert.strictEqual(res.statusCode, 403);
    });

    it('répond 401 sans session', async () => {
      const res = await agent.get('/api/team');

      assert.strictEqual(res.statusCode, 401);
    });
  });
});
