import { dev } from '@igojs/server';
import assert from 'assert';

import Answer from '../../../app/models/Answer';
import Attempt from '../../../app/models/Attempt';
import ChapterProgress from '../../../app/models/ChapterProgress';
import Follower from '../../../app/models/Follower';
import Reward from '../../../app/models/Reward';
import StudySession from '../../../app/models/StudySession';
import User from '../../../app/models/User';
import { aiClient } from '../../../app/shared/ai';
import type { Message } from '../../../app/shared/ai';

import { getWorksheetForm } from '../../../app/features/tracks/chapters.service';
import { getTrack } from '../../../app/features/tracks/tracks.service';

import { outbox } from '../../../app/shared/mail';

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

// Un chapitre dont la feuille 1 n'a pas encore ses réponses attendues ; null quand toutes les ont
const unpreparedChapter = () =>
  getTrack(TRACK)
    ?.subjects.flatMap((subject) => subject.chapters)
    .filter((chapter) => chapter.available)
    .find((chapter) =>
      getWorksheetForm(TRACK, chapter.code, 1)?.questions.every(
        (q) => !q.expected?.length && !q.correct?.length,
      ),
    )?.code ?? null;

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
      assert.match(res.data.lessonHtml, /class="box methode"/);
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

    it('sur confirmation, arrête l’autre séance et lance celle-ci', async () => {
      const student = await createStudent();
      const first = await start(student.id, 'M01');

      const res = await agent.post('/api/study-sessions', {
        session: { userId: student.id },
        body: { chapter: 'F01', origin: 'suggested', replace: true },
      });

      assert.strictEqual(res.statusCode, 201);
      assert.strictEqual(res.data.chapter.code, 'F01');
      const abandoned = await StudySession.find(first.data.id);
      assert.ok(abandoned?.abandoned_at);
      assert.strictEqual(abandoned?.finished_at, null);
      // rien n'est perdu : M01 n'a pas de progression, il reviendra comme nouveau chapitre
      assert.strictEqual(await ChapterProgress.where({ student_id: student.id }).count(), 0);

      // une séance abandonnée ne compte pas dans la semaine
      const today = await agent.get('/api/today', { session: { userId: student.id } });
      assert.strictEqual(today.data.week.done, 0);
      assert.strictEqual(today.data.sessions[0].chapter.code, 'F01');
      assert.strictEqual(today.data.sessions[0].status, 'ongoing');
    });

    it('n’arrête rien si la nouvelle séance ne peut pas commencer', async () => {
      const student = await createStudent();
      const first = await start(student.id, 'M01');
      await ChapterProgress.create({
        student_id: student.id,
        track: TRACK,
        chapter: 'F01',
        stars: 3,
        next_kind: null,
      });

      const res = await agent.post('/api/study-sessions', {
        session: { userId: student.id },
        body: { chapter: 'F01', origin: 'chosen', replace: true },
      });

      assert.strictEqual(res.statusCode, 409);
      assert.strictEqual(res.data.type, '/problems/chapter-mastered');
      assert.strictEqual((await StudySession.find(first.data.id))?.abandoned_at, null);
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
      const parent = await User.create({ role: 'follower', email: 'parent@example.com' });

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
      // la fiche se relit pendant la feuille
      assert.match(res.data.lessonHtml, /class="box methode"/);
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
    assert.deepStrictEqual(Object.keys(first).toSorted(), [
      'kind',
      'label',
      'math',
      'ref',
      'required',
      'width',
    ]);
    assert.strictEqual(first.ref, 'M01-f1-ex1-a');
    // une largeur par paliers, pas la longueur de la réponse attendue
    assert.strictEqual(first.width, 6);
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

// Les réponses attendues de la feuille 1 de M01, dans l'ordre des champs à règle
const M01_F1: Record<string, string> = {
  'M01-f1-ex1-a': '17',
  'M01-f1-ex1-b': '32',
  'M01-f1-ex1-c': '14',
  'M01-f1-ex1-d': '14',
  'M01-f1-ex1-f': '26',
  'M01-f1-ex2-a': '-4',
  'M01-f1-ex2-b': '-10',
  'M01-f1-ex2-c': '-4',
  'M01-f1-ex2-d': '5',
  'M01-f1-ex2-e': '-5',
  'M01-f1-ex2-f': '0',
  'M01-f1-ex3-a': '-24',
  'M01-f1-ex3-b': '35',
  'M01-f1-ex3-c': '4',
  'M01-f1-ex3-d': '-7',
  'M01-f1-ex3-e': '-30',
  'M01-f1-ex3-f': '1',
  'M01-f1-ex4-b': '-11',
  'M01-f1-ex4-d': '-2',
};

// Remplit toute la feuille : les réponses données, sinon une valeur quelconque
const fillWorksheet = async (
  userId: number,
  session: { id: number; worksheet: { questions: { ref: string; required: boolean }[] } },
  answers: Record<string, string>,
) => {
  for (const q of session.worksheet.questions) {
    if (q.required) {
      await save(userId, session.id, q.ref, answers[q.ref] ?? 'mon calcul');
    }
  }
};

const submit = (userId: number, id: number) =>
  agent.post(`/api/study-sessions/${id}/submit`, { session: { userId } });

describe('api/study-sessions, la correction', function () {
  it('corrige une feuille juste : 100 %, réussie, le corrigé s’ouvre', async () => {
    const { student, session } = await atWorksheet();
    await fillWorksheet(student.id, session, M01_F1);

    const res = await submit(student.id, session.id);

    assert.strictEqual(res.data.step, 'result');
    assert.strictEqual(res.data.result.score, 100);
    assert.strictEqual(res.data.result.passed, true);
    assert.strictEqual(res.data.result.canRetry, false);
    // les zones de calcul et de rédaction sont hors note
    assert.strictEqual(res.data.result.marks['M01-f1-ex1-e'], null);
    assert.strictEqual(res.data.result.marks['M01-f1-ex1-a'], true);
    assert.ok(res.data.lessonHtml, 'la fiche pour « Revoir le cours »');

    const key = await agent.post(`/api/study-sessions/${session.id}/answer-key`, {
      session: { userId: student.id },
    });
    assert.strictEqual(key.data.step, 'answer_key');
  });

  it('marque les questions à revoir, avec un indice et jamais la bonne réponse', async () => {
    const { student, session } = await atWorksheet();
    await fillWorksheet(student.id, session, {
      ...M01_F1,
      'M01-f1-ex1-a': '32',
      'M01-f1-ex2-a': '4',
      'M01-f1-ex3-a': '24',
      'M01-f1-ex3-b': '-35',
    });

    const res = await submit(student.id, session.id);

    // 15 justes sur 19 corrigées
    assert.strictEqual(res.data.result.score, 79);
    assert.strictEqual(res.data.result.passed, false);
    assert.strictEqual(res.data.result.canRetry, true);
    assert.strictEqual(res.data.result.redoCount, 4);
    assert.strictEqual(res.data.result.marks['M01-f1-ex1-a'], false);
    assert.match(res.data.result.hints['M01-f1-ex1-a'], /Relis/);
    const body = JSON.stringify(res.data);
    assert.doesNotMatch(body, /expected|"correct"/);
    assert.doesNotMatch(res.data.result.hints['M01-f1-ex1-a'], /17/);

    const key = await agent.post(`/api/study-sessions/${session.id}/answer-key`, {
      session: { userId: student.id },
    });
    assert.strictEqual(key.statusCode, 409);
  });

  it('fait reprendre seulement les questions à revoir, les justes gardées', async () => {
    const { student, session } = await atWorksheet();
    await fillWorksheet(student.id, session, { ...M01_F1, 'M01-f1-ex1-a': '32' });
    await fillWorksheet(student.id, session, {
      ...M01_F1,
      'M01-f1-ex1-a': '32',
      'M01-f1-ex1-b': '1',
      'M01-f1-ex1-c': '1',
      'M01-f1-ex1-d': '1',
    });
    await submit(student.id, session.id);

    const res = await agent.post(`/api/study-sessions/${session.id}/retry`, {
      session: { userId: student.id },
    });

    assert.strictEqual(res.data.step, 'worksheet');
    const worksheet = res.data.worksheet;
    assert.strictEqual(worksheet.attempt, 2);
    assert.deepStrictEqual(worksheet.redo.toSorted(), [
      'M01-f1-ex1-a',
      'M01-f1-ex1-b',
      'M01-f1-ex1-c',
      'M01-f1-ex1-d',
    ]);
    assert.ok(worksheet.locked.includes('M01-f1-ex2-a'));
    assert.strictEqual(worksheet.answers['M01-f1-ex2-a'], '-4');
    assert.strictEqual(worksheet.answers['M01-f1-ex1-a'], undefined);
    // la zone de calcul, hors note, est recopiée sans être verrouillée
    assert.strictEqual(worksheet.answers['M01-f1-ex1-e'], 'mon calcul');
    assert.ok(!worksheet.locked.includes('M01-f1-ex1-e'));

    const locked = await save(student.id, session.id, 'M01-f1-ex2-a', '0');
    assert.strictEqual(locked.statusCode, 409);

    for (const ref of worksheet.redo) {
      await save(student.id, session.id, ref, M01_F1[ref]);
    }
    const second = await submit(student.id, session.id);
    assert.strictEqual(second.data.result.attempt, 2);
    assert.strictEqual(second.data.result.score, 100);
    assert.strictEqual(second.data.result.passed, true);
    const carried = await Answer.where({
      question_ref: 'M01-f1-ex2-a',
      graded_by: 'carried_over',
    }).count();
    assert.strictEqual(carried, 1);
  });

  it('s’arrête au 3e essai, et ouvre alors le corrigé', async () => {
    const { student, session } = await atWorksheet();
    const wrong = {
      ...M01_F1,
      'M01-f1-ex1-a': '0',
      'M01-f1-ex1-b': '0',
      'M01-f1-ex1-c': '0',
      'M01-f1-ex1-d': '0',
    };
    await fillWorksheet(student.id, session, wrong);
    await submit(student.id, session.id);
    for (let i = 0; i < 2; i++) {
      const again = await agent.post(`/api/study-sessions/${session.id}/retry`, {
        session: { userId: student.id },
      });
      for (const ref of again.data.worksheet.redo) {
        await save(student.id, session.id, ref, '0');
      }
      await submit(student.id, session.id);
    }

    const current = await agent.get('/api/study-sessions/current', {
      session: { userId: student.id },
    });
    assert.strictEqual(current.data.result.attempt, 3);
    assert.strictEqual(current.data.result.canRetry, false);
    const fourth = await agent.post(`/api/study-sessions/${session.id}/retry`, {
      session: { userId: student.id },
    });
    assert.strictEqual(fourth.statusCode, 409);
    const key = await agent.post(`/api/study-sessions/${session.id}/answer-key`, {
      session: { userId: student.id },
    });
    assert.strictEqual(key.data.step, 'answer_key');
  });

  it('ne note pas une feuille qui n’a pas encore de réponses attendues', async function () {
    const code = unpreparedChapter();
    if (!code) {
      return this.skip();
    }
    const student = await createStudent();
    const started = await start(student.id, code);
    const read = await agent.post(`/api/study-sessions/${started.data.id}/lesson-read`, {
      session: { userId: student.id },
    });
    await fillWorksheet(student.id, read.data, {});

    const res = await submit(student.id, read.data.id);

    assert.strictEqual(res.data.result.score, null);
    assert.strictEqual(res.data.result.passed, null);
    assert.strictEqual(res.data.result.canRetry, false);
  });
});

const post = (userId: number, id: number, path: string) =>
  agent.post(`/api/study-sessions/${id}/${path}`, { session: { userId } });

describe('api/study-sessions, le corrigé et le bilan', function () {
  it('refuse le corrigé avant l’heure (403), puis le donne avec les questions à revoir', async () => {
    const { student, session } = await atWorksheet();
    const early = await agent.get(`/api/study-sessions/${session.id}/answer-key`, {
      session: { userId: student.id },
    });
    assert.strictEqual(early.statusCode, 403);

    await fillWorksheet(student.id, session, { ...M01_F1, 'M01-f1-ex1-a': '0' });
    await submit(student.id, session.id);

    const res = await agent.get(`/api/study-sessions/${session.id}/answer-key`, {
      session: { userId: student.id },
    });
    assert.strictEqual(res.statusCode, 200);
    assert.match(res.data.html, /<h2>Exercice 1/);
    assert.doesNotMatch(res.data.html, /Feuille 2|<h1/);
    assert.deepStrictEqual(res.data.toReview, [{ ref: 'M01-f1-ex1-a', label: 'a) 5+3×4=' }]);
  });

  it('termine la séance : 1re étoile, feuille 2 dans 2 jours, la séance compte', async () => {
    const { student, session } = await atWorksheet();
    await fillWorksheet(student.id, session, M01_F1);
    await submit(student.id, session.id);
    await post(student.id, session.id, 'answer-key');

    const res = await post(student.id, session.id, 'finish');

    assert.strictEqual(res.data.step, 'summary');
    assert.deepStrictEqual(res.data.summary, {
      passed: true,
      graded: true,
      score: 100,
      attempts: 1,
      star: 1,
      next: { kind: 'worksheet2', inDays: 2 },
      week: { done: 1, planned: 0 },
      streakDays: 0,
      sessionsToday: 1,
      rewards: [],
    });
    const progress = await ChapterProgress.where({
      student_id: student.id,
      chapter: 'M01',
    }).first();
    assert.strictEqual(progress?.stars, 1);
    assert.strictEqual(progress?.next_kind, 'worksheet2');
    const stored = await StudySession.find(session.id);
    assert.ok(stored?.finished_at && stored.day);

    // le bilan se relit après coup ; la séance n'est plus en cours
    const again = await agent.get(`/api/study-sessions/${session.id}`, {
      session: { userId: student.id },
    });
    assert.strictEqual(again.data.summary.star, 1);
    const current = await agent.get('/api/study-sessions/current', {
      session: { userId: student.id },
    });
    assert.strictEqual(current.statusCode, 404);
  });

  it('atteint la récompense des parents au bilan de la séance, une seule fois, et les prévient', async () => {
    const { student, session } = await atWorksheet();
    const parent = await User.create({ role: 'follower', email: 'parent@example.com' });
    await Follower.create({
      student_id: student.id,
      user_id: parent.id,
      email: parent.email,
      access: 'full',
      status: 'accepted',
    });
    await Reward.create({
      student_id: student.id,
      label: 'Choisir le film du soir',
      at_session: 1,
    });
    await Reward.create({ student_id: student.id, label: 'Une sortie', at_session: 2 });
    outbox.length = 0;
    await fillWorksheet(student.id, session, M01_F1);
    await submit(student.id, session.id);
    await post(student.id, session.id, 'answer-key');

    const res = await post(student.id, session.id, 'finish');

    assert.deepStrictEqual(res.data.summary.rewards, ['Choisir le film du soir']);
    const reached = await Reward.where({ label: 'Choisir le film du soir' }).first();
    assert.strictEqual(reached?.reached_session_id, session.id);
    assert.strictEqual((await Reward.where({ label: 'Une sortie' }).first())?.reached_at, null);
    assert.deepStrictEqual(
      outbox.map((m) => [m.template, m.to]),
      [['reward-reached', 'parent@example.com']],
    );
  });

  it('après trois essais manqués : pas d’étoile, la feuille revient le lendemain', async () => {
    const { student, session } = await atWorksheet();
    const wrong = {
      ...M01_F1,
      'M01-f1-ex1-a': '0',
      'M01-f1-ex1-b': '0',
      'M01-f1-ex1-c': '0',
      'M01-f1-ex1-d': '0',
    };
    await fillWorksheet(student.id, session, wrong);
    await submit(student.id, session.id);
    for (let i = 0; i < 2; i++) {
      const again = await post(student.id, session.id, 'retry');
      for (const ref of again.data.worksheet.redo) {
        await save(student.id, session.id, ref, '0');
      }
      await submit(student.id, session.id);
    }
    await post(student.id, session.id, 'answer-key');

    const res = await post(student.id, session.id, 'finish');

    assert.strictEqual(res.data.summary.passed, false);
    assert.strictEqual(res.data.summary.star, null);
    assert.strictEqual(res.data.summary.attempts, 3);
    assert.deepStrictEqual(res.data.summary.next, { kind: 'retry', inDays: 1 });
    const progress = await ChapterProgress.where({
      student_id: student.id,
      chapter: 'M01',
    }).first();
    assert.strictEqual(progress?.stars, 0);
    assert.strictEqual(progress?.next_kind, 'retry');
  });

  it('compte comme réussie une feuille qui n’a pas encore de réponses attendues', async function () {
    const code = unpreparedChapter();
    if (!code) {
      return this.skip();
    }
    const student = await createStudent();
    const started = await start(student.id, code);
    const read = await post(student.id, started.data.id, 'lesson-read');
    await fillWorksheet(student.id, read.data, {});
    await submit(student.id, read.data.id);
    await post(student.id, read.data.id, 'answer-key');

    const res = await post(student.id, read.data.id, 'finish');

    assert.strictEqual(res.data.summary.graded, false);
    assert.strictEqual(res.data.summary.star, 1);
  });

  it('ne termine pas une séance avant le corrigé', async () => {
    const { student, session } = await atWorksheet();

    const res = await post(student.id, session.id, 'finish');

    assert.strictEqual(res.statusCode, 409);
  });

  it('ne montre pas le bilan ni le corrigé d’un autre élève', async () => {
    const { session } = await atWorksheet();
    const other = await createStudent('ines@example.com');

    const show = await agent.get(`/api/study-sessions/${session.id}`, {
      session: { userId: other.id },
    });
    const key = await agent.get(`/api/study-sessions/${session.id}/answer-key`, {
      session: { userId: other.id },
    });

    assert.strictEqual(show.statusCode, 404);
    assert.strictEqual(key.statusCode, 404);
  });
});

// une feuille réussie avec une question à revoir : la 1re
const passedWithOneWrong = async () => {
  const { student, session } = await atWorksheet();
  await fillWorksheet(student.id, session, { ...M01_F1, 'M01-f1-ex1-a': '12' });
  const res = await submit(student.id, session.id);
  return { student, session, res };
};

describe('api/study-sessions, corriger une feuille réussie', function () {
  it('propose de reprendre les questions à revoir, sans y obliger', async () => {
    const { res } = await passedWithOneWrong();

    assert.strictEqual(res.data.result.passed, true);
    assert.strictEqual(res.data.result.redoCount, 1);
    assert.strictEqual(res.data.result.canRetry, true);
    assert.strictEqual(res.data.result.improved, null);
  });

  it('rouvre la question avec l’ancienne réponse et son indice, puis dit ce qui a changé', async () => {
    const { student, session } = await passedWithOneWrong();

    const again = await post(student.id, session.id, 'retry');

    assert.strictEqual(again.statusCode, 200);
    assert.strictEqual(again.data.worksheet.attempt, 2);
    assert.deepStrictEqual(again.data.worksheet.redo, ['M01-f1-ex1-a']);
    assert.deepStrictEqual(again.data.worksheet.previous, { 'M01-f1-ex1-a': '12' });
    assert.ok(again.data.worksheet.hints['M01-f1-ex1-a']);
    await save(student.id, session.id, 'M01-f1-ex1-a', '17');
    const res = await submit(student.id, session.id);
    assert.strictEqual(res.data.result.score, 100);
    assert.strictEqual(res.data.result.improved, 1);
    assert.strictEqual(res.data.result.canRetry, false);

    await post(student.id, session.id, 'answer-key');
    const done = await post(student.id, session.id, 'finish');
    assert.strictEqual(done.data.summary.star, 1);
    assert.strictEqual(done.data.summary.attempts, 2);
  });

  it('garde l’étoile d’un essai réussi, même si le suivant est moins bon', async () => {
    const { student, session } = await passedWithOneWrong();
    await post(student.id, session.id, 'retry');
    await save(student.id, session.id, 'M01-f1-ex1-a', '99');
    const res = await submit(student.id, session.id);

    assert.strictEqual(res.data.result.passed, true);
    const key = await post(student.id, session.id, 'answer-key');
    assert.strictEqual(key.statusCode, 200);
    const done = await post(student.id, session.id, 'finish');
    assert.strictEqual(done.data.summary.star, 1);
    assert.strictEqual(done.data.summary.passed, true);
  });

  it('ne propose rien de plus à une feuille juste partout', async () => {
    const { student, session } = await atWorksheet();
    await fillWorksheet(student.id, session, M01_F1);
    await submit(student.id, session.id);

    const res = await post(student.id, session.id, 'retry');

    assert.strictEqual(res.statusCode, 409);
  });

  it('refuse un nouvel essai une fois le corrigé ouvert (409)', async () => {
    const { student, session } = await passedWithOneWrong();
    await post(student.id, session.id, 'answer-key');

    const res = await post(student.id, session.id, 'retry');

    assert.strictEqual(res.statusCode, 409);
  });
});

describe('api/study-sessions, une séance arrêtée ailleurs', function () {
  it('n’enregistre plus rien sur une séance arrêtée, et le dit (409)', async () => {
    const { student, session } = await atWorksheet();
    await agent.post('/api/study-sessions', {
      session: { userId: student.id },
      body: { chapter: 'F01', origin: 'chosen', replace: true },
    });

    const saved = await save(student.id, session.id, 'M01-f1-ex1-a', '17');
    const submitted = await submit(student.id, session.id);

    assert.strictEqual(saved.statusCode, 409);
    assert.strictEqual(saved.data.type, '/problems/study-session-stopped');
    assert.strictEqual(submitted.statusCode, 409);
    const answers = await Answer.where({ question_ref: 'M01-f1-ex1-a' }).list();
    assert.deepStrictEqual(answers, []);
  });
});

const lastFinished = (userId: number | null, chapter: string) =>
  agent.get(
    `/api/study-sessions/last-finished?chapter=${chapter}`,
    userId ? { session: { userId } } : {},
  );

describe('GET /api/study-sessions/last-finished', function () {
  it('donne le bilan de la dernière séance terminée sur le chapitre', async () => {
    const { student, session } = await atWorksheet();
    await fillWorksheet(student.id, session, M01_F1);
    await submit(student.id, session.id);
    await post(student.id, session.id, 'answer-key');
    await post(student.id, session.id, 'finish');

    const res = await lastFinished(student.id, 'M01');

    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.data.id, session.id);
    assert.strictEqual(res.data.summary.star, 1);
  });

  it('répond 404 sans séance terminée sur ce chapitre', async () => {
    const { student } = await atWorksheet();

    const res = await lastFinished(student.id, 'M01');

    assert.strictEqual(res.statusCode, 404);
  });

  it('refuse un code de chapitre mal formé (400)', async () => {
    const student = await createStudent();

    const res = await lastFinished(student.id, 'nimporte');

    assert.strictEqual(res.statusCode, 400);
  });

  it('répond 401 sans session', async () => {
    const res = await lastFinished(null, 'M01');

    assert.strictEqual(res.statusCode, 401);
  });
});

describe('api/study-sessions, revenir sur un chapitre', function () {
  it('feuille 1 à refaire : le rappel « À retenir » d’abord, la fiche entière à déplier', async () => {
    const student = await createStudent();
    await ChapterProgress.create({
      student_id: student.id,
      track: TRACK,
      chapter: 'M01',
      stars: 0,
      next_kind: 'retry',
      due_on: new Date(),
    });

    // ce qui est dû passe avant un nouveau chapitre
    const today = await agent.get('/api/today', { session: { userId: student.id } });
    assert.strictEqual(today.data.sessions[0].chapter.code, 'M01');
    assert.strictEqual(today.data.sessions[0].kind, 'retry');

    const res = await start(student.id, 'M01');

    assert.strictEqual(res.data.kind, 'retry');
    assert.strictEqual(res.data.step, 'reminder');
    assert.match(res.data.reminderHtml, /class="box retenir"/);
    assert.doesNotMatch(res.data.reminderHtml, /class="box (methode|definition|piege)"/);
    assert.match(res.data.lessonHtml, /class="box methode"/);
  });

  it('feuille 2 : directement la feuille, sans le cours', async () => {
    const student = await createStudent();
    await ChapterProgress.create({
      student_id: student.id,
      track: TRACK,
      chapter: 'M01',
      stars: 1,
      next_kind: 'worksheet2',
      due_on: new Date(),
    });

    const res = await start(student.id, 'M01');

    assert.strictEqual(res.data.step, 'worksheet');
    assert.strictEqual(res.data.worksheet.number, 2);
    assert.strictEqual(res.data.lessonHtml, null);
    assert.strictEqual(res.data.reminderHtml, null);
  });
});

describe('api/study-sessions, les rédactions corrigées par l’IA', function () {
  const original = aiClient.complete;
  let sent: Message[][] = [];

  afterEach(() => {
    aiClient.complete = original;
    sent = [];
  });

  // un faux service d'IA : il répond selon la question, et garde ce qu'il a reçu
  const fakeAi = (answer: (prompt: string) => string) => {
    aiClient.complete = async (messages) => {
      sent.push(messages);
      return answer(messages[1].content);
    };
  };

  it('compte une rédaction juste dans la note', async () => {
    fakeAi(() => '{"juste": true, "manque": ""}');
    const { student, session } = await atWorksheet();
    await fillWorksheet(student.id, session, M01_F1);

    const res = await submit(student.id, session.id);

    assert.strictEqual(res.data.result.marks['M01-f1-ex1-e'], true);
    assert.strictEqual(res.data.result.marks['M01-f1-ex4-c'], true);
    assert.strictEqual(res.data.result.score, 100);
    assert.strictEqual(res.data.result.aiUngraded, 0);
    // une zone de calcul et une rédaction par appel : 4 sur la feuille 1 de M01
    assert.strictEqual(sent.length, 4);
    const answer = await Answer.where({ question_ref: 'M01-f1-ex4-c' }).first();
    assert.strictEqual(answer?.graded_by, 'ai');
  });

  it('vérifie une zone de calcul numérique sans l’IA', async () => {
    fakeAi(() => '{"juste": false, "manque": "faux"}');
    const { student, session } = await atWorksheet();
    await fillWorksheet(student.id, session, {
      ...M01_F1,
      'M01-f1-ex1-e': '30 - 2 * 2',
      'M01-f1-ex4-a': '-3 -8',
      'M01-f1-ex4-c': '2 × 10 = 30',
    });

    const res = await submit(student.id, session.id);

    assert.strictEqual(res.data.result.marks['M01-f1-ex1-e'], true);
    assert.strictEqual(res.data.result.marks['M01-f1-ex4-a'], true);
    assert.strictEqual(res.data.result.marks['M01-f1-ex4-c'], false);
    assert.strictEqual(
      res.data.result.feedback['M01-f1-ex4-c'],
      'La ligne « 2 × 10 = 30 » est fausse : vérifie-la.',
    );
    // seule la rédaction part à l'IA
    assert.strictEqual(sent.length, 1);
    const answer = await Answer.where({ question_ref: 'M01-f1-ex1-e' }).first();
    assert.strictEqual(answer?.graded_by, 'rule');
  });

  it('marque à revoir et montre ce qui manque, sans rien de l’élève', async () => {
    fakeAi((prompt) => {
      if (prompt.includes('zone de calcul) : B=')) {
        return '{"juste": false, "manque": "Tu trouves -2 et non -11."}';
      }
      return prompt.includes('rédaction) : Pourquoi')
        ? '{"juste": false, "manque": "Il faut dire que la multiplication passe avant."}'
        : '{"juste": true, "manque": ""}';
    });
    const { student, session } = await atWorksheet();
    await fillWorksheet(student.id, session, M01_F1);

    const res = await submit(student.id, session.id);

    assert.strictEqual(res.data.result.marks['M01-f1-ex4-e'], false);
    assert.match(res.data.result.hints['M01-f1-ex4-e'], /mots clés/);
    const answer = await Answer.where({ question_ref: 'M01-f1-ex4-e' }).first();
    assert.strictEqual(answer?.feedback, 'Il faut dire que la multiplication passe avant.');
    assert.strictEqual(
      res.data.result.feedback['M01-f1-ex4-e'],
      'Il faut dire que la multiplication passe avant.',
    );
    // un message qui donne une réponse attendue de l'exercice n'est pas montré
    assert.strictEqual(res.data.result.marks['M01-f1-ex4-c'], false);
    assert.strictEqual(res.data.result.feedback['M01-f1-ex4-c'], undefined);
    assert.match(res.data.result.hints['M01-f1-ex4-c'], /chaque étape/);
    // l'IA reçoit l'énoncé, le corrigé, la question et la réponse ; jamais le nom ni l'adresse
    const prompts = JSON.stringify(sent);
    assert.match(prompts, /Corrigé/);
    assert.match(prompts, /mon calcul/);
    assert.doesNotMatch(prompts, /Léo|leo@example\.com/);
  });

  it('ne bloque pas la feuille quand l’IA ne répond pas : nouvelle tentative, puis hors note', async () => {
    let calls = 0;
    aiClient.complete = async () => {
      calls++;
      throw new Error('délai dépassé');
    };
    const { student, session } = await atWorksheet();
    await fillWorksheet(student.id, session, M01_F1);

    const res = await submit(student.id, session.id);

    assert.strictEqual(res.data.step, 'result');
    assert.strictEqual(res.data.result.score, 100);
    assert.strictEqual(res.data.result.marks['M01-f1-ex4-c'], null);
    assert.strictEqual(res.data.result.aiUngraded, 4);
    // deux tentatives par réponse
    assert.strictEqual(calls, 8);
  });

  it('n’appelle pas l’IA sur une feuille qui n’a pas encore ses réponses attendues', async function () {
    const code = unpreparedChapter();
    if (!code) {
      return this.skip();
    }
    fakeAi(() => '{"juste": true, "manque": ""}');
    const student = await createStudent();
    const started = await start(student.id, code);
    const read = await post(student.id, started.data.id, 'lesson-read');
    await fillWorksheet(student.id, read.data, {});

    const res = await submit(student.id, read.data.id);

    assert.strictEqual(res.data.result.score, null);
    assert.strictEqual(sent.length, 0);
  });
});
