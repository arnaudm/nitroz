import { dev } from '@igojs/server';
import assert from 'assert';

import ChapterProgress from '../../../app/models/ChapterProgress';
import StudySession from '../../../app/models/StudySession';
import User from '../../../app/models/User';
import { addDays, parisTodayYmd } from '../../../app/shared/dates';

dev.test();

const agent = dev.agent;
const TRACK = '3eme-2026-2027';

const createStudent = () =>
  User.create({
    role: 'student',
    email: 'leo@example.com',
    first_name: 'Léo',
    track: TRACK,
    onboarded_at: new Date(),
  });

const inDays = (n: number) => new Date(`${addDays(parisTodayYmd(), n)}T00:00:00`);

describe('api/chapters', function () {
  describe('GET /api/chapters', function () {
    it('ne montre rien tant qu’aucun chapitre n’est commencé', async () => {
      const student = await createStudent();

      const res = await agent.get('/api/chapters', { session: { userId: student.id } });

      assert.strictEqual(res.statusCode, 200);
      assert.deepStrictEqual(res.data.chapters, []);
    });

    it('liste les chapitres commencés, avec étoiles et prochaine étape', async () => {
      const student = await createStudent();
      await ChapterProgress.create({
        student_id: student.id,
        track: TRACK,
        chapter: 'M01',
        stars: 1,
        next_kind: 'worksheet2',
        due_on: inDays(2),
      });
      await ChapterProgress.create({
        student_id: student.id,
        track: TRACK,
        chapter: 'F01',
        stars: 3,
        next_kind: null,
      });
      // une première séance en cours compte comme un chapitre commencé
      await StudySession.create({
        student_id: student.id,
        track: TRACK,
        chapter: 'H01',
        worksheet: 1,
        kind: 'new',
        origin: 'chosen',
        step: 'lesson',
      });

      const res = await agent.get('/api/chapters', { session: { userId: student.id } });

      assert.deepStrictEqual(
        res.data.chapters.map((c: { code: string }) => c.code),
        ['F01', 'H01', 'M01'],
      );
      const [f01, h01, m01] = res.data.chapters;
      assert.strictEqual(f01.mastered, true);
      assert.strictEqual(h01.ongoing, true);
      assert.deepStrictEqual(m01.next, { kind: 'worksheet2', dueOn: addDays(parisTodayYmd(), 2) });
      assert.strictEqual(m01.stars, 1);
      assert.strictEqual(m01.title, 'Calculs de base : priorités, relatifs, fractions');
    });

    it('répond 401 sans session et 403 à un parent', async () => {
      const parent = await User.create({ role: 'parent', email: 'parent@example.com' });

      assert.strictEqual((await agent.get('/api/chapters')).statusCode, 401);
      const res = await agent.get('/api/chapters', { session: { userId: parent.id } });
      assert.strictEqual(res.statusCode, 403);
    });
  });
});
