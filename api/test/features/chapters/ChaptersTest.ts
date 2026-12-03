import { dev } from '@igojs/server';
import assert from 'assert';

import Attempt from '../../../app/models/Attempt';
import ChapterProgress from '../../../app/models/ChapterProgress';
import StudySession from '../../../app/models/StudySession';
import User from '../../../app/models/User';
import { addDays, parisToday, parisTodayYmd } from '../../../app/shared/dates';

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

// Une séance terminée, avec son dernier essai
const finished = async (
  studentId: number,
  values: {
    chapter: string;
    kind: 'new' | 'retry' | 'worksheet2' | 'review';
    score: number | null;
    passed: boolean | null;
  },
) => {
  const session = await StudySession.create({
    student_id: studentId,
    track: TRACK,
    chapter: values.chapter,
    worksheet: values.kind === 'worksheet2' ? 2 : 1,
    kind: values.kind,
    origin: 'suggested',
    step: 'summary',
    finished_at: new Date(),
    day: parisToday(),
  });
  await Attempt.create({
    study_session_id: session.id,
    number: 1,
    submitted_at: new Date(),
    score: values.score,
    passed: values.passed,
  });
};

const url = (name: string) => `/api/tracks/${TRACK}/chapters/M01/pdf/${name}`;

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
      const parent = await User.create({ role: 'follower', email: 'parent@example.com' });

      assert.strictEqual((await agent.get('/api/chapters')).statusCode, 401);
      const res = await agent.get('/api/chapters', { session: { userId: parent.id } });
      assert.strictEqual(res.statusCode, 403);
    });
  });

  describe('GET /api/chapters/:code', function () {
    it('donne les étoiles gagnées, l’historique, la prochaine étape et les PDF', async () => {
      const student = await createStudent();
      await finished(student.id, { chapter: 'M01', kind: 'new', score: 60, passed: false });
      await finished(student.id, { chapter: 'M01', kind: 'retry', score: 85, passed: true });
      await ChapterProgress.create({
        student_id: student.id,
        track: TRACK,
        chapter: 'M01',
        stars: 1,
        next_kind: 'worksheet2',
        due_on: inDays(2),
      });

      const res = await agent.get('/api/chapters/M01', { session: { userId: student.id } });

      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.data.stars, 1);
      assert.deepStrictEqual(res.data.starsWon, [
        { star: 1, worksheet: 1, date: parisTodayYmd(), score: 85 },
        null,
        null,
      ]);
      assert.deepStrictEqual(
        res.data.history.map((h: { kind: string; passed: boolean }) => [h.kind, h.passed]),
        [
          ['retry', true],
          ['new', false],
        ],
      );
      assert.strictEqual(res.data.mastered, false);
      assert.deepStrictEqual(
        res.data.pdfs.map((p: { label: string }) => p.label),
        ['Fiche de cours', 'Feuille d’exercices 1', 'Feuille d’exercices 2'],
      );
      assert.ok(res.data.pdfs.every((p: { url: string }) => !/corrige/.test(p.url)));
    });

    it('décrit un chapitre pas encore commencé', async () => {
      const student = await createStudent();

      const res = await agent.get('/api/chapters/F01', { session: { userId: student.id } });

      assert.strictEqual(res.data.started, false);
      assert.strictEqual(res.data.next, null);
      assert.deepStrictEqual(res.data.starsWon, [null, null, null]);
    });

    it('ne connaît pas un chapitre sans fiches, et refuse un code mal formé', async () => {
      const student = await createStudent();

      const missing = await agent.get('/api/chapters/M99', { session: { userId: student.id } });
      const invalid = await agent.get('/api/chapters/abc', { session: { userId: student.id } });

      assert.strictEqual(missing.statusCode, 404);
      assert.strictEqual(invalid.statusCode, 400);
    });
  });

  describe('GET /api/chapters/:code/lesson', function () {
    it('donne la fiche de cours à relire', async () => {
      const student = await createStudent();

      const res = await agent.get('/api/chapters/M01/lesson', { session: { userId: student.id } });

      assert.strictEqual(res.statusCode, 200);
      assert.match(res.data.html, /class="box methode"/);
    });

    it('ne connaît pas un chapitre sans fiches', async () => {
      const student = await createStudent();

      const res = await agent.get('/api/chapters/M99/lesson', { session: { userId: student.id } });

      assert.strictEqual(res.statusCode, 404);
    });
  });

  describe('les PDF', function () {
    it('sert la fiche et les feuilles, jamais le corrigé', async () => {
      const student = await createStudent();

      const sheets = await Promise.all(
        ['1-cours.pdf', '2-feuille-1.pdf', '4-feuille-2.pdf'].map((name) =>
          agent.get(url(name), { session: { userId: student.id } }),
        ),
      );
      const keys = await Promise.all(
        ['3-corrige-1.pdf', '5-corrige-2.pdf'].map((name) =>
          agent.get(url(name), { session: { userId: student.id } }),
        ),
      );

      assert.deepStrictEqual(
        sheets.map((s) => s.statusCode),
        [200, 200, 200],
      );
      assert.deepStrictEqual(
        keys.map((k) => k.statusCode),
        [404, 404],
      );
    });
  });
});
