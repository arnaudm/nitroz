import { dev } from '@igojs/server';
import assert from 'assert';

import Answer from '../../../app/models/Answer';
import Attempt from '../../../app/models/Attempt';
import ChapterProgress from '../../../app/models/ChapterProgress';
import StudySession from '../../../app/models/StudySession';
import User from '../../../app/models/User';

dev.test();

const agent = dev.agent;
const TRACK = '3eme-2026-2027';

const createStudent = (email = 'leo@example.com') =>
  User.create({
    role: 'student',
    email,
    first_name: 'Léo',
    track: TRACK,
    onboarded_at: new Date(),
  });

const start = (userId: number, chapter = 'M01') =>
  agent.post('/api/study-sessions', {
    session: { userId },
    body: { chapter, origin: 'suggested' },
  });

describe('api/study-sessions', function () {
  describe('POST /api/study-sessions', function () {
    it('lance un nouveau chapitre sur sa fiche de cours', async () => {
      const student = await createStudent();

      const res = await start(student.id);

      assert.strictEqual(res.statusCode, 201);
      assert.strictEqual(res.data.kind, 'new');
      assert.strictEqual(res.data.step, 'lesson');
      assert.strictEqual(res.data.chapter.code, 'M01');
      assert.match(res.data.lessonHtml, /<div class="box methode">/);
      assert.match(res.data.lessonHtml, /class="katex"/);
      const session = await StudySession.where({ student_id: student.id }).first();
      assert.strictEqual(session?.worksheet, 1);
      assert.strictEqual(session?.origin, 'suggested');
    });

    it('prend le type de séance dans la progression du chapitre', async () => {
      const student = await createStudent();
      await ChapterProgress.create({
        student_id: student.id,
        track: TRACK,
        chapter: 'M01',
        stars: 1,
        next_kind: 'worksheet2',
      });

      const res = await start(student.id);

      assert.strictEqual(res.data.kind, 'worksheet2');
      assert.strictEqual(res.data.step, 'worksheet');
      assert.strictEqual(res.data.stars, 1);
      assert.strictEqual(res.data.lessonHtml, null);
    });

    it('reprend la séance en cours sur le même chapitre', async () => {
      const student = await createStudent();
      const first = await start(student.id);

      const again = await start(student.id);

      assert.strictEqual(again.statusCode, 201);
      assert.strictEqual(again.data.id, first.data.id);
      assert.strictEqual(await StudySession.count(), 1);
    });

    it('refuse une deuxième séance pendant qu’une autre est en cours', async () => {
      const student = await createStudent();
      await start(student.id, 'M01');

      const res = await start(student.id, 'F01');

      assert.strictEqual(res.statusCode, 409);
      assert.strictEqual(res.data.type, '/problems/other-session-ongoing');
    });

    it('refuse un chapitre maîtrisé', async () => {
      const student = await createStudent();
      await ChapterProgress.create({
        student_id: student.id,
        track: TRACK,
        chapter: 'M01',
        stars: 3,
        next_kind: null,
      });

      const res = await start(student.id);

      assert.strictEqual(res.statusCode, 409);
      assert.strictEqual(res.data.type, '/problems/chapter-mastered');
    });

    it('ne connaît pas un chapitre sans fiches', async () => {
      const student = await createStudent();

      const res = await start(student.id, 'M99');

      assert.strictEqual(res.statusCode, 404);
    });

    it('refuse un code de chapitre mal formé', async () => {
      const student = await createStudent();

      const res = await start(student.id, '../etc');

      assert.strictEqual(res.statusCode, 400);
    });

    it('répond 401 sans session et 403 à un parent', async () => {
      const parent = await User.create({ role: 'parent', email: 'parent@example.com' });

      assert.strictEqual((await agent.post('/api/study-sessions', { body: {} })).statusCode, 401);
      assert.strictEqual((await start(parent.id)).statusCode, 403);
    });
  });

  describe('GET /api/study-sessions/current', function () {
    it('renvoie la séance en cours', async () => {
      const student = await createStudent();
      await start(student.id);

      const res = await agent.get('/api/study-sessions/current', {
        session: { userId: student.id },
      });

      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.data.chapter.code, 'M01');
    });

    it('répond 404 sans séance en cours', async () => {
      const student = await createStudent();

      const res = await agent.get('/api/study-sessions/current', {
        session: { userId: student.id },
      });

      assert.strictEqual(res.statusCode, 404);
      assert.strictEqual(res.data.type, '/problems/no-ongoing-session');
    });
  });

  describe('POST /api/study-sessions/:id/lesson-read', function () {
    it('note la fiche lue et passe à la feuille', async () => {
      const student = await createStudent();
      const started = await start(student.id);

      const res = await agent.post(`/api/study-sessions/${started.data.id}/lesson-read`, {
        session: { userId: student.id },
      });

      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.data.step, 'worksheet');
      assert.strictEqual(res.data.lessonHtml, null);
      const session = await StudySession.find(started.data.id);
      assert.ok(session?.lesson_read_at);
    });

    it('ne montre pas la séance d’un autre élève', async () => {
      const student = await createStudent();
      const other = await createStudent('ines@example.com');
      const started = await start(student.id);

      const res = await agent.post(`/api/study-sessions/${started.data.id}/lesson-read`, {
        session: { userId: other.id },
      });

      assert.strictEqual(res.statusCode, 404);
    });

    it('refuse un identifiant invalide', async () => {
      const student = await createStudent();

      const res = await agent.post('/api/study-sessions/abc/lesson-read', {
        session: { userId: student.id },
      });

      assert.strictEqual(res.statusCode, 400);
    });
  });
});

// Un élève dont la séance de M01 en est à la feuille 1
const atWorksheet = async () => {
  const student = await createStudent();
  const started = await start(student.id);
  const res = await agent.post(`/api/study-sessions/${started.data.id}/lesson-read`, {
    session: { userId: student.id },
  });
  return { student, session: res.data };
};

const save = (userId: number, id: number, ref: string, value: unknown) =>
  agent.put(`/api/study-sessions/${id}/answers/${ref}`, {
    session: { userId },
    body: { value },
  });

describe('api/study-sessions, la feuille', function () {
  it('ouvre la feuille 1 en formulaire, sans réponse attendue', async () => {
    const { session } = await atWorksheet();

    assert.strictEqual(session.worksheet.number, 1);
    assert.strictEqual(session.worksheet.attempt, 1);
    assert.deepStrictEqual(session.worksheet.answers, {});
    const first = session.worksheet.questions[0];
    assert.deepStrictEqual(Object.keys(first).toSorted(), ['kind', 'label', 'ref', 'required']);
    assert.strictEqual(first.ref, 'M01-f1-ex1-a');
    assert.match(session.worksheet.html, /data-q="M01-f1-ex1-a"/);
    assert.strictEqual(await Attempt.count(), 1);
  });

  it('enregistre une réponse au fil de la saisie, et la remplace ensuite', async () => {
    const { student, session } = await atWorksheet();

    assert.strictEqual((await save(student.id, session.id, 'M01-f1-ex1-a', '1')).statusCode, 204);
    assert.strictEqual((await save(student.id, session.id, 'M01-f1-ex1-a', '17')).statusCode, 204);

    const current = await agent.get('/api/study-sessions/current', {
      session: { userId: student.id },
    });
    assert.deepStrictEqual(current.data.worksheet.answers, { 'M01-f1-ex1-a': '17' });
    const answer = await Answer.first();
    assert.strictEqual(answer?.question_label, 'a) 5+3×4=');
  });

  it('refuse une question qui n’est pas sur la feuille', async () => {
    const { student, session } = await atWorksheet();

    const res = await save(student.id, session.id, 'M01-f1-ex9-z', '1');

    assert.strictEqual(res.statusCode, 404);
  });

  it('refuse une valeur qui ne va pas avec le champ', async () => {
    const { student, session } = await atWorksheet();

    const res = await save(student.id, session.id, 'M01-f1-ex1-a', [0]);

    assert.strictEqual(res.statusCode, 400);
  });

  it('ne laisse pas écrire dans la séance d’un autre élève', async () => {
    const { session } = await atWorksheet();
    const other = await createStudent('ines@example.com');

    const res = await save(other.id, session.id, 'M01-f1-ex1-a', '1');

    assert.strictEqual(res.statusCode, 404);
  });

  it('refuse de valider tant qu’une réponse obligatoire manque, et dit laquelle', async () => {
    const { student, session } = await atWorksheet();
    await save(student.id, session.id, 'M01-f1-ex1-a', '17');

    const res = await agent.post(`/api/study-sessions/${session.id}/submit`, {
      session: { userId: student.id },
    });

    assert.strictEqual(res.statusCode, 400);
    assert.strictEqual(res.data.type, '/problems/missing-answers');
    const paths = res.data.errors.map((e: { path: string }) => e.path);
    assert.ok(paths.includes('M01-f1-ex1-b'));
    assert.ok(!paths.includes('M01-f1-ex1-a'));
  });

  it('valide une feuille complète et passe au résultat', async () => {
    const { student, session } = await atWorksheet();
    for (const q of session.worksheet.questions) {
      if (q.required) {
        await save(student.id, session.id, q.ref, q.kind === 'check' ? [0] : 'réponse');
      }
    }

    const res = await agent.post(`/api/study-sessions/${session.id}/submit`, {
      session: { userId: student.id },
    });

    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.data.step, 'result');
    assert.ok((await Attempt.first())?.submitted_at);
    const late = await save(student.id, session.id, 'M01-f1-ex1-a', '1');
    assert.strictEqual(late.statusCode, 409);
  });
});
