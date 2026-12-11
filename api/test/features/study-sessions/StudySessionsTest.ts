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
import { parisToday, parisTodayYmd, toYmd } from '../../../app/shared/dates';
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

// Un élève dont la séance de M01 (ou d'un autre chapitre) en est à la feuille 1
const atWorksheet = async (chapter = 'M01') => {
  const student = await createStudent();
  const started = await start(student.id, chapter);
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

  describe('un choix unique (○ et ●)', function () {
    const VRAI_FAUX = 'H01-f1-ex3-a';

    it('dit au navigateur qu’un groupe est à choix unique, jamais la bonne option', async () => {
      const { session } = await atWorksheet('H01');

      const question = session.worksheet.questions.find(
        (q: { ref: string }) => q.ref === VRAI_FAUX,
      );
      assert.deepStrictEqual(
        [question.kind, question.single, question.options, question.correct],
        ['check', true, 2, undefined],
      );
    });

    it('enregistre Vrai puis Faux, et refuse deux options (400)', async () => {
      const { student, session } = await atWorksheet('H01');

      assert.strictEqual((await save(student.id, session.id, VRAI_FAUX, [0])).statusCode, 204);
      assert.strictEqual((await save(student.id, session.id, VRAI_FAUX, [1])).statusCode, 204);
      const res = await save(student.id, session.id, VRAI_FAUX, [0, 1]);

      assert.strictEqual(res.statusCode, 400);
      assert.strictEqual(res.data.type, '/problems/single-choice');
      const answer = await Answer.where({ question_ref: VRAI_FAUX }).first();
      assert.deepStrictEqual(answer?.value, [1]);
    });

    it('relit une réponse à deux options enregistrée avant, à revoir, et la remplace d’un clic', async () => {
      const { student, session } = await atWorksheet('H01');
      for (const q of h01Form().questions) {
        await save(student.id, session.id, q.ref, q.kind === 'check' ? q.correct : 'x');
      }
      await (await Answer.where({ question_ref: VRAI_FAUX }).first())!.update({ value: [0, 1] });

      const current = await agent.get('/api/study-sessions/current', {
        session: { userId: student.id },
      });
      assert.deepStrictEqual(current.data.worksheet.answers[VRAI_FAUX], [0, 1]);
      const graded = await submit(student.id, session.id);
      assert.strictEqual(graded.data.result.marks[VRAI_FAUX], false);

      assert.strictEqual((await save(student.id, session.id, VRAI_FAUX, [1])).statusCode, 204);
      const second = await submit(student.id, session.id);
      assert.strictEqual(second.data.result.marks[VRAI_FAUX], true);
    });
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
    const validated = (await Attempt.first())!;
    assert.ok(validated.submitted_at);
    // une réponse changée ensuite est une correction : l'essai validé ne bouge pas
    await save(student.id, session.id, 'M01-f1-ex1-a', '1');
    const kept = await Answer.where({
      attempt_id: validated.id,
      question_ref: 'M01-f1-ex1-a',
    }).first();
    assert.strictEqual(kept?.value, 'réponse');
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

// La feuille 1 de H01, gardée en mémoire : un test peut en changer une question
const h01Form = () => getWorksheetForm(TRACK, 'H01', 1)!;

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
    assert.match(res.data.result.exerciseHints[1], /Relis/);
    const body = JSON.stringify(res.data);
    assert.doesNotMatch(body, /expected|"correct"/);
    assert.doesNotMatch(res.data.result.exerciseHints[1], /17/);

    const key = await agent.post(`/api/study-sessions/${session.id}/answer-key`, {
      session: { userId: student.id },
    });
    assert.strictEqual(key.statusCode, 409);
  });

  it('accepte un article devant un mot de vocabulaire, et n’envoie pas vers un encadré absent', async () => {
    const { student, session } = await atWorksheet('H01');
    assert.doesNotMatch(session.lessonHtml, /class="box methode"/);
    const answers: Record<string, string> = {
      'H01-f1-ex2-b': 'les tranchées',
      'H01-f1-ex2-c': 'traité de versailles',
    };
    for (const q of session.worksheet.questions) {
      await save(student.id, session.id, q.ref, q.kind === 'check' ? [0] : (answers[q.ref] ?? 'x'));
    }

    const res = await submit(student.id, session.id);

    assert.strictEqual(res.data.result.marks['H01-f1-ex2-b'], true);
    assert.strictEqual(res.data.result.marks['H01-f1-ex2-c'], false);
    const hint = res.data.result.exerciseHints[2];
    assert.match(hint, /fiche de cours/);
    assert.doesNotMatch(hint, /Méthode|pas à pas/);
  });

  it('dit qu’une réponse est presque juste, à l’orthographe près, et l’enregistre', async () => {
    const { student, session } = await atWorksheet('H01');
    const answers: Record<string, string> = {
      'H01-f1-ex2-b': 'tranchees',
      'H01-f1-ex2-c': 'armistise',
      'H01-f1-ex2-d': 'traité de Versailles',
    };
    for (const q of session.worksheet.questions) {
      await save(student.id, session.id, q.ref, q.kind === 'check' ? [0] : (answers[q.ref] ?? 'x'));
    }

    const res = await submit(student.id, session.id);

    const { marks, feedback, exerciseHints } = res.data.result;
    assert.strictEqual(marks['H01-f1-ex2-b'], false);
    assert.strictEqual(feedback['H01-f1-ex2-b'], 'Presque ! Vérifie les accents.');
    assert.strictEqual(feedback['H01-f1-ex2-c'], 'Presque ! Vérifie l’orthographe.');
    assert.strictEqual(feedback['H01-f1-ex2-d'], undefined);
    assert.match(exerciseHints[2], /fiche de cours/);
    const first = await Attempt.where({ study_session_id: session.id, number: 1 }).first();
    const row = await Answer.where({ attempt_id: first!.id, question_ref: 'H01-f1-ex2-b' }).first();
    assert.strictEqual(row?.graded_by, 'rule');
    assert.strictEqual(row?.feedback, 'Presque ! Vérifie les accents.');

    // corrigée sur le résultat, elle passe juste ; l'autre reste presque
    await save(student.id, session.id, 'H01-f1-ex2-b', 'tranchées');
    const second = await submit(student.id, session.id);

    assert.strictEqual(second.data.result.marks['H01-f1-ex2-b'], true);
    assert.strictEqual(second.data.result.feedback['H01-f1-ex2-b'], undefined);
    assert.strictEqual(
      second.data.result.feedback['H01-f1-ex2-c'],
      'Presque ! Vérifie l’orthographe.',
    );
  });

  it('se corrige sur le résultat : les justes verrouillées, les autres gardent la réponse', async () => {
    const { student, session } = await atWorksheet();
    await fillWorksheet(student.id, session, {
      ...M01_F1,
      'M01-f1-ex1-a': '32',
      'M01-f1-ex1-b': '1',
      'M01-f1-ex1-c': '1',
      'M01-f1-ex1-d': '1',
    });
    const first = await submit(student.id, session.id);
    assert.deepStrictEqual(first.data.result.editable.includes('M01-f1-ex1-a'), true);
    assert.strictEqual(first.data.result.editable.includes('M01-f1-ex2-a'), false);
    assert.strictEqual(first.data.result.pending, false);

    // une juste ne se modifie pas
    const locked = await save(student.id, session.id, 'M01-f1-ex2-a', '0');
    assert.strictEqual(locked.statusCode, 409);
    const saved = await save(student.id, session.id, 'M01-f1-ex1-a', '17');
    assert.strictEqual(saved.statusCode, 204);

    // la correction est gardée, l'essai pas encore compté
    const current = await agent.get('/api/study-sessions/current', {
      session: { userId: student.id },
    });
    assert.strictEqual(current.data.step, 'result');
    assert.strictEqual(current.data.result.attempt, 1);
    assert.strictEqual(current.data.result.pending, true);
    assert.strictEqual(current.data.worksheet.answers['M01-f1-ex1-a'], '17');
    assert.strictEqual(current.data.worksheet.answers['M01-f1-ex1-b'], '1');

    for (const ref of ['M01-f1-ex1-b', 'M01-f1-ex1-c', 'M01-f1-ex1-d']) {
      await save(student.id, session.id, ref, M01_F1[ref]);
    }
    const second = await submit(student.id, session.id);
    assert.strictEqual(second.data.step, 'result');
    assert.strictEqual(second.data.result.attempt, 2);
    assert.strictEqual(second.data.result.score, 100);
    assert.strictEqual(second.data.result.improved, 4);
    assert.strictEqual(second.data.result.pending, false);
    const carried = await Answer.where({
      question_ref: 'M01-f1-ex2-a',
      graded_by: 'carried_over',
    }).count();
    assert.strictEqual(carried, 1);
  });

  it('garde toutes les corrections envoyées en même temps, avant la validation', async () => {
    const { student, session } = await atWorksheet();
    const wrong = ['M01-f1-ex1-a', 'M01-f1-ex1-b', 'M01-f1-ex1-c', 'M01-f1-ex1-d'];
    await fillWorksheet(student.id, session, {
      ...M01_F1,
      ...Object.fromEntries(wrong.map((ref) => [ref, '0'])),
    });
    await submit(student.id, session.id);

    // « Valider mes corrections » envoie d'un coup ce qui attendait encore
    const saved = await Promise.all(
      wrong.map((ref) => save(student.id, session.id, ref, M01_F1[ref])),
    );

    assert.deepStrictEqual(
      saved.map((res) => res.statusCode),
      [204, 204, 204, 204],
    );
    const second = await submit(student.id, session.id);
    assert.strictEqual(second.statusCode, 200);
    assert.strictEqual(second.data.result.attempt, 2);
    assert.strictEqual(second.data.result.score, 100);
  });

  describe('une question qui change de type pendant la séance', function () {
    const REF = 'H01-f1-ex3-a';
    let restore: (() => void) | null = null;

    // La fiche est modifiée : les cases deviennent un champ texte, au même rang
    const becomeText = () => {
      const questions = h01Form().questions;
      const i = questions.findIndex((q) => q.ref === REF);
      const before = questions[i];
      questions[i] = {
        ...before,
        kind: 'text',
        expected: ['5/6'],
        options: undefined,
        correct: undefined,
      };
      restore = () => {
        questions[i] = before;
      };
    };

    afterEach(() => {
      restore?.();
      restore = null;
    });

    // Cases justes, le reste à revoir : la feuille se corrige
    const gradedWithCheckRight = async () => {
      const { student, session } = await atWorksheet('H01');
      for (const q of h01Form().questions) {
        await save(student.id, session.id, q.ref, q.kind === 'check' ? q.correct : 'x');
      }
      const first = await submit(student.id, session.id);
      assert.strictEqual(first.data.result.marks[REF], true);
      assert.strictEqual(first.data.result.canRetry, true);
      return { student, session };
    };

    it('valide les corrections quand la fiche change après leur début', async () => {
      const { student, session } = await gradedWithCheckRight();
      await save(student.id, session.id, 'H01-f1-ex1-a', 'y');
      becomeText();

      const current = await agent.get('/api/study-sessions/current', {
        session: { userId: student.id },
      });
      assert.strictEqual(current.statusCode, 200);
      assert.strictEqual(current.data.result.editable.includes(REF), false);

      const second = await submit(student.id, session.id);

      assert.strictEqual(second.statusCode, 200);
      assert.strictEqual(second.data.result.attempt, 2);
      assert.strictEqual(second.data.result.marks[REF], true);
    });

    it('valide les corrections quand la fiche change avant leur début', async () => {
      const { student, session } = await gradedWithCheckRight();
      becomeText();
      await save(student.id, session.id, 'H01-f1-ex1-a', 'y');

      const second = await submit(student.id, session.id);

      assert.strictEqual(second.statusCode, 200);
      assert.strictEqual(second.data.result.attempt, 2);
      assert.strictEqual(second.data.result.marks[REF], true);
    });
  });

  describe('une question dont le libellé change pendant la séance', function () {
    let restore: (() => void) | null = null;

    // La fiche est modifiée : la question garde son identifiant, son libellé change
    const relabel = (ref: string, previousLabel?: string, required?: boolean) => {
      const questions = getWorksheetForm(TRACK, 'M01', 1)!.questions;
      const i = questions.findIndex((q) => q.ref === ref);
      const before = questions[i];
      questions[i] = {
        ...before,
        label: 'a) une autre question',
        previousLabel,
        required: required ?? before.required,
      };
      restore = () => {
        questions[i] = before;
      };
      return before.label;
    };

    afterEach(() => {
      restore?.();
      restore = null;
    });

    it('vide le champ d’un essai en cours sans effacer la réponse, et garde les autres', async () => {
      const { student, session } = await atWorksheet();
      await save(student.id, session.id, 'M01-f1-ex1-a', '17');
      await save(student.id, session.id, 'M01-f1-ex1-b', '32');
      relabel('M01-f1-ex1-a');
      const read = () =>
        agent.get('/api/study-sessions/current', { session: { userId: student.id } });

      await read();
      const current = await read();

      assert.deepStrictEqual(current.data.worksheet.answers, { 'M01-f1-ex1-b': '32' });
      assert.deepStrictEqual(current.data.worksheet.locked, []);
      const kept = await Answer.where({ question_ref: 'M01-f1-ex1-a' }).list();
      assert.deepStrictEqual(
        kept.map((a) => a.value),
        ['17'],
      );
      const saved = await save(student.id, session.id, 'M01-f1-ex1-a', '18');
      assert.strictEqual(saved.statusCode, 204);
      const answers = await Answer.where({ question_ref: 'M01-f1-ex1-a' }).list();
      assert.deepStrictEqual(
        answers.map((a) => [a.value, a.question_label]),
        [['18', 'a) une autre question']],
      );
    });

    it('supprime les réponses masquées quand l’élève valide, avant de corriger', async () => {
      const { student, session } = await atWorksheet();
      await fillWorksheet(student.id, session, M01_F1);
      relabel('M01-f1-ex1-a', undefined, false);

      const res = await submit(student.id, session.id);

      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(await Answer.where({ question_ref: 'M01-f1-ex1-a' }).count(), 0);
      assert.strictEqual(res.data.result.marks['M01-f1-ex1-b'], true);
    });

    it('ne supprime rien quand la validation est refusée : la réponse masquée reste en base', async () => {
      const { student, session } = await atWorksheet();
      await fillWorksheet(student.id, session, M01_F1);
      relabel('M01-f1-ex1-a');

      const res = await submit(student.id, session.id);

      // masquée, une question obligatoire compte comme sans réponse
      assert.strictEqual(res.statusCode, 400);
      assert.strictEqual(res.data.type, '/problems/missing-answers');
      const kept = await Answer.where({ question_ref: 'M01-f1-ex1-a' }).list();
      assert.deepStrictEqual(
        kept.map((a) => a.value),
        ['17'],
      );
    });

    it('la copie vers l’essai suivant ne touche pas une réponse masquée', async () => {
      const { student, session } = await atWorksheet();
      await fillWorksheet(student.id, session, {
        ...M01_F1,
        'M01-f1-ex1-b': '1',
        'M01-f1-ex1-c': '1',
      });
      await submit(student.id, session.id);
      // une correction commencée sur le résultat : l'essai 2 reçoit la copie du premier
      await save(student.id, session.id, 'M01-f1-ex1-c', '99');
      const label = relabel('M01-f1-ex1-c');
      // une autre correction refait la copie : la réponse masquée de l'essai 2 reste telle quelle
      assert.strictEqual(
        (await save(student.id, session.id, 'M01-f1-ex1-b', '32')).statusCode,
        204,
      );

      const draft = (await Attempt.where({ study_session_id: session.id, number: 2 }).first())!;
      const rows = await Answer.where({
        attempt_id: draft.id,
        question_ref: 'M01-f1-ex1-c',
      }).list();
      assert.deepStrictEqual(
        rows.map((a) => [a.value, a.question_label, a.graded_by]),
        [['99', label, null]],
      );
    });

    it('garde une réponse enregistrée avec le libellé d’avant les libellés précis', async () => {
      const { student, session } = await atWorksheet();
      await save(student.id, session.id, 'M01-f1-ex1-a', '17');
      relabel('M01-f1-ex1-a', 'a) 5+3×4=');

      const current = await agent.get('/api/study-sessions/current', {
        session: { userId: student.id },
      });

      assert.strictEqual(current.data.worksheet.answers['M01-f1-ex1-a'], '17');
    });

    it('ne recopie ni ne verrouille une réponse juste dont le libellé a changé', async () => {
      const { student, session } = await atWorksheet();
      await fillWorksheet(student.id, session, { ...M01_F1, 'M01-f1-ex1-b': '1' });
      const first = await submit(student.id, session.id);
      assert.strictEqual(first.data.result.marks['M01-f1-ex1-a'], true);
      relabel('M01-f1-ex1-a');

      const current = await agent.get('/api/study-sessions/current', {
        session: { userId: student.id },
      });
      assert.strictEqual(current.data.result.marks['M01-f1-ex1-a'], null);
      assert.strictEqual(current.data.result.editable.includes('M01-f1-ex1-a'), true);
      assert.strictEqual(current.data.worksheet.answers['M01-f1-ex1-a'], undefined);

      await save(student.id, session.id, 'M01-f1-ex1-b', '32');
      const missing = await submit(student.id, session.id);
      assert.strictEqual(missing.data.type, '/problems/missing-answers');
      assert.strictEqual(
        (await save(student.id, session.id, 'M01-f1-ex1-a', '17')).statusCode,
        204,
      );
      const second = await submit(student.id, session.id);
      assert.strictEqual(second.data.result.marks['M01-f1-ex1-a'], true);
      const carried = await Answer.where({
        question_ref: 'M01-f1-ex1-a',
        graded_by: 'carried_over',
      }).count();
      assert.strictEqual(carried, 0);
    });
  });

  describe('la correction d’une ligne de vrai/faux laissée vide', function () {
    const ROW = 'H01-f1-ex9-z';

    afterEach(() => {
      const questions = h01Form().questions;
      questions.splice(
        questions.findIndex((q) => q.ref === ROW),
        1,
      );
    });

    it('supporte deux validations simultanées', async () => {
      h01Form().questions.push({
        ref: ROW,
        kind: 'writing',
        required: false,
        label: 'a) une phrase fausse',
        rowCorrection: { outOfScore: false },
      });
      const { student, session } = await atWorksheet('H01');
      for (const q of h01Form().questions) {
        if (q.required) {
          await save(student.id, session.id, q.ref, q.kind === 'check' ? [0] : 'x');
        }
      }

      const [first, second] = await Promise.all([
        submit(student.id, session.id),
        submit(student.id, session.id),
      ]);

      assert.notStrictEqual(first.statusCode, 500);
      assert.notStrictEqual(second.statusCode, 500);
      const rows = await Answer.where({ question_ref: ROW }).list();
      assert.deepStrictEqual(
        rows.map((a) => [a.value, a.correct]),
        [['', false]],
      );
    });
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
      await save(student.id, session.id, 'M01-f1-ex1-a', '1');
      await submit(student.id, session.id);
    }

    const current = await agent.get('/api/study-sessions/current', {
      session: { userId: student.id },
    });
    assert.strictEqual(current.data.result.attempt, 3);
    assert.strictEqual(current.data.result.canRetry, false);
    assert.deepStrictEqual(current.data.result.editable, []);
    const fourth = await save(student.id, session.id, 'M01-f1-ex1-a', '17');
    assert.strictEqual(fourth.statusCode, 409);
    const key = await agent.post(`/api/study-sessions/${session.id}/answer-key`, {
      session: { userId: student.id },
    });
    assert.strictEqual(key.data.step, 'answer_key');
  });
});

const post = (userId: number, id: number, path: string) =>
  agent.post(`/api/study-sessions/${id}/${path}`, { session: { userId } });

// Une feuille 1 perdue à ses trois essais, puis terminée : le bilan propose alors le choix
const failThrice = async (chapter = 'M01') => {
  const { student, session } = await atWorksheet(chapter);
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
    await save(student.id, session.id, 'M01-f1-ex1-a', '1');
    await submit(student.id, session.id);
  }
  await post(student.id, session.id, 'answer-key');
  const finished = await post(student.id, session.id, 'finish');
  return { student, session, finished };
};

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
    // la feuille elle-même, l'explication sous chaque exercice, jamais « Pour le parent »
    assert.match(res.data.html, /<h2>Exercice 1[\s\S]*data-q="M01-f1-ex1-a"/);
    assert.match(res.data.html, /Corrigé de l’exercice 1/);
    assert.doesNotMatch(res.data.html, /Feuille 2|<h1|Pour le parent|Attendu/);
    // la première forme de chaque champ, jamais les autres ni les options
    assert.strictEqual(res.data.expected['M01-f1-ex1-a'].html, '17');
    assert.doesNotMatch(JSON.stringify(res.data.expected), /unité|Attendu|cible|±/);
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
      setAside: null,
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
      email: parent.email!,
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
      await save(student.id, session.id, 'M01-f1-ex1-a', '1');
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

  describe('mettre un chapitre de côté (US-62)', function () {
    it('propose le choix au bilan d’une feuille perdue au 3e essai', async () => {
      const { finished } = await failThrice();

      assert.strictEqual(finished.data.summary.setAside, 'offer');
    });

    it('« plus tard » sort le chapitre des séances du jour, et le bilan le dit', async () => {
      const { student, session } = await failThrice();

      const res = await post(student.id, session.id, 'set-aside');

      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.data.summary.setAside, 'done');
      const progress = await ChapterProgress.where({
        student_id: student.id,
        chapter: 'M01',
      }).first();
      assert.ok(progress?.set_aside_at, 'le chapitre porte sa marque');
      // la séance faite aujourd'hui reste à l'écran ; c'est la suivante qui ne se propose plus
      const today = await agent.get('/api/today', { session: { userId: student.id } });
      assert.ok(
        !today.data.sessions.some(
          (s: { chapter: { code: string }; status: string }) =>
            s.chapter.code === 'M01' && s.status !== 'done',
        ),
        'M01 ne se propose plus',
      );
    });

    it('rejoué, « plus tard » ne repousse pas le retour', async () => {
      const { student, session } = await failThrice();
      await post(student.id, session.id, 'set-aside');
      const first = await ChapterProgress.where({
        student_id: student.id,
        chapter: 'M01',
      }).first();

      await post(student.id, session.id, 'set-aside');

      const again = await ChapterProgress.where({
        student_id: student.id,
        chapter: 'M01',
      }).first();
      assert.strictEqual(again?.set_aside_after, first?.set_aside_after);
    });

    it('un chapitre mis de côté se reprend avant son retour, et la marque tombe', async () => {
      const { student, session } = await failThrice();
      await post(student.id, session.id, 'set-aside');

      // US-17 : le chapitre reste ouvert, l'élève peut le relancer quand il veut
      const relaunched = await agent.post('/api/study-sessions', {
        session: { userId: student.id },
        body: { chapter: 'M01', origin: 'chosen' },
      });

      assert.strictEqual(relaunched.statusCode, 201);
      const progress = await ChapterProgress.where({
        student_id: student.id,
        chapter: 'M01',
      }).first();
      assert.strictEqual(progress?.set_aside_at, null, 'reprendre le chapitre le remet en jeu');
      // le dueOn du mois tombe avec la marque : sinon le chapitre resterait écarté
      assert.ok(
        progress?.due_on && toYmd(progress.due_on) <= parisTodayYmd(),
        'la date du mois ne retient plus le chapitre',
      );
    });

    it('à la troisième séance ratée d’affilée, met de côté sans demander', async () => {
      const { student, session } = await failThrice();
      // deux séances ratées de plus sur le même chapitre
      let last = session;
      for (const _ of [2, 3]) {
        const again = await agent.post('/api/study-sessions', {
          session: { userId: student.id },
          body: { chapter: 'M01', origin: 'chosen' },
        });
        const atSheet = await post(student.id, again.data.id, 'lesson-read');
        const wrong = Object.fromEntries(
          Object.keys(M01_F1).map((ref) => [ref, M01_F1[ref] === null ? 'mon calcul' : '0']),
        );
        await fillWorksheet(student.id, atSheet.data, wrong);
        await submit(student.id, again.data.id);
        for (let i = 0; i < 2; i++) {
          await save(student.id, again.data.id, 'M01-f1-ex1-a', `9${i}`);
          await submit(student.id, again.data.id);
        }
        await post(student.id, again.data.id, 'answer-key');
        last = (await post(student.id, again.data.id, 'finish')).data;
      }

      assert.strictEqual(last.summary.setAside, 'forced');
      const progress = await ChapterProgress.where({
        student_id: student.id,
        chapter: 'M01',
      }).first();
      assert.ok(progress?.set_aside_at, 'le chapitre est de côté sans que l’élève l’ait demandé');
    });

    it('les étoiles et la série ne changent pas quand on met de côté', async () => {
      const { student, session } = await failThrice();
      const before = await ChapterProgress.where({
        student_id: student.id,
        chapter: 'M01',
      }).first();

      const res = await post(student.id, session.id, 'set-aside');

      const after = await ChapterProgress.where({
        student_id: student.id,
        chapter: 'M01',
      }).first();
      assert.strictEqual(after?.stars, before?.stars);
      // la séance a été faite : elle compte toujours pour la semaine et la série
      assert.strictEqual(res.data.summary.week.done, 1);
      assert.strictEqual(res.data.summary.sessionsToday, 1);
    });

    it('refuse « plus tard » depuis un bilan périmé, le chapitre ayant avancé', async () => {
      const { student, session } = await failThrice();
      // l'élève reprend et réussit : le chapitre passe à la feuille 2
      const relaunched = await agent.post('/api/study-sessions', {
        session: { userId: student.id },
        body: { chapter: 'M01', origin: 'chosen' },
      });
      const atSheet = await post(student.id, relaunched.data.id, 'lesson-read');
      await fillWorksheet(student.id, atSheet.data, M01_F1);
      await submit(student.id, relaunched.data.id);
      await post(student.id, relaunched.data.id, 'answer-key');
      await post(student.id, relaunched.data.id, 'finish');

      // l'ancien bilan est resté ouvert dans un onglet
      const res = await post(student.id, session.id, 'set-aside');

      assert.strictEqual(res.statusCode, 409);
      const progress = await ChapterProgress.where({
        student_id: student.id,
        chapter: 'M01',
      }).first();
      assert.strictEqual(progress?.set_aside_at, null);
      assert.strictEqual(progress?.next_kind, 'worksheet2');
    });

    it('refuse « plus tard » sur une feuille réussie (409)', async () => {
      const { student, session } = await atWorksheet();
      await fillWorksheet(student.id, session, M01_F1);
      await submit(student.id, session.id);
      await post(student.id, session.id, 'answer-key');
      await post(student.id, session.id, 'finish');

      const res = await post(student.id, session.id, 'set-aside');

      assert.strictEqual(res.statusCode, 409);
      assert.strictEqual(res.data.type, '/problems/set-aside-not-allowed');
    });

    it('refuse « plus tard » avant le bilan (409)', async () => {
      const { student, session } = await atWorksheet();

      const res = await post(student.id, session.id, 'set-aside');

      assert.strictEqual(res.statusCode, 409);
    });

    it('ne met pas de côté le chapitre d’un autre élève (404)', async () => {
      const { session } = await failThrice();
      const other = await createStudent('ines@example.com');

      const res = await post(other.id, session.id, 'set-aside');

      assert.strictEqual(res.statusCode, 404);
    });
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

  it('se corrige sur place, puis dit ce qui a changé', async () => {
    const { student, session } = await passedWithOneWrong();

    await save(student.id, session.id, 'M01-f1-ex1-a', '17');
    const res = await submit(student.id, session.id);

    assert.strictEqual(res.data.result.attempt, 2);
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
    await save(student.id, session.id, 'M01-f1-ex1-b', '99');
    const res = await submit(student.id, session.id);

    assert.strictEqual(res.data.result.passed, true);
    const key = await post(student.id, session.id, 'answer-key');
    assert.strictEqual(key.statusCode, 200);
    const done = await post(student.id, session.id, 'finish');
    assert.strictEqual(done.data.summary.star, 1);
    assert.strictEqual(done.data.summary.passed, true);
  });

  it('ne laisse rien modifier sur une feuille juste partout', async () => {
    const { student, session } = await atWorksheet();
    await fillWorksheet(student.id, session, M01_F1);
    const first = await submit(student.id, session.id);

    const res = await save(student.id, session.id, 'M01-f1-ex1-a', '18');

    assert.deepStrictEqual(first.data.result.editable, []);
    assert.strictEqual(res.statusCode, 409);
  });

  it('abandonne les corrections pas validées en ouvrant le corrigé, puis refuse tout essai', async () => {
    const { student, session } = await passedWithOneWrong();
    await save(student.id, session.id, 'M01-f1-ex1-a', '17');

    await post(student.id, session.id, 'answer-key');
    const res = await save(student.id, session.id, 'M01-f1-ex1-a', '17');
    const done = await post(student.id, session.id, 'finish');

    assert.strictEqual(res.statusCode, 409);
    // le corrigé et le bilan suivent le dernier essai validé
    assert.strictEqual(done.data.summary.attempts, 1);
    assert.strictEqual(await Attempt.where({ study_session_id: session.id }).count(), 1);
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

  it('termine une feuille déjà réussie au lieu de l’abandonner : l’étoile est gagnée', async () => {
    const { student, session } = await passedWithOneWrong();

    await agent.post('/api/study-sessions', {
      session: { userId: student.id },
      body: { chapter: 'F01', origin: 'chosen', replace: true },
    });

    const stopped = await StudySession.find(session.id);
    assert.strictEqual(stopped?.abandoned_at, null);
    assert.ok(stopped?.finished_at);
    const progress = await ChapterProgress.where({
      student_id: student.id,
      chapter: 'M01',
    }).first();
    assert.strictEqual(progress?.stars, 1);
    assert.strictEqual(progress?.next_kind, 'worksheet2');
    const today = await agent.get('/api/today', { session: { userId: student.id } });
    assert.strictEqual(today.data.week.done, 1);
  });

  it('abandonne une feuille à revoir tant qu’il reste un essai', async () => {
    const { student, session } = await atWorksheet();
    await fillWorksheet(student.id, session, {});
    await submit(student.id, session.id);

    await agent.post('/api/study-sessions', {
      session: { userId: student.id },
      body: { chapter: 'F01', origin: 'chosen', replace: true },
    });

    const stopped = await StudySession.find(session.id);
    assert.ok(stopped?.abandoned_at);
    assert.strictEqual(stopped?.finished_at, null);
    assert.strictEqual(await ChapterProgress.where({ student_id: student.id }).count(), 0);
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

  it('vérifie sans l’IA une zone de calcul dont l’énoncé porte l’expression', async () => {
    fakeAi(() => '{"juste": false, "manque": "faux"}');
    const student = await createStudent();
    const session = await StudySession.create({
      student_id: student.id,
      track: TRACK,
      chapter: 'M01',
      worksheet: 2,
      kind: 'worksheet2',
      origin: 'chosen',
      step: 'worksheet',
      day: parisToday(),
    });
    await Attempt.create({ study_session_id: session.id, number: 1 });
    for (const q of getWorksheetForm(TRACK, 'M01', 2)!.questions.filter((x) => x.required)) {
      await save(student.id, session.id, q.ref, 'mon calcul');
    }
    // « Calcule A = 2/3 + 1/3 × 5/2 » : 1/3 × 5/2 = 5/6 fait de tête, 9/6 pas simplifié
    await save(student.id, session.id, 'M01-f2-ex5-a', '2/3 + 5/6 = 9/6');

    const res = await submit(student.id, session.id);

    assert.strictEqual(res.data.result.marks['M01-f2-ex5-a'], true);
    const answer = await Answer.where({ question_ref: 'M01-f2-ex5-a' }).first();
    assert.strictEqual(answer?.graded_by, 'rule');
    assert.ok(sent.every((m) => !m[1].content.includes('Exercice 5')));
  });

  it('marque à revoir et montre ce qui manque, sans rien de l’élève', async () => {
    fakeAi((prompt) => {
      if (prompt.includes('zone de calcul) : B=')) {
        return '{"juste": false, "manque": "Tu trouves -2 et non -11."}';
      }
      return prompt.includes('rédaction) : Pourquoi')
        ? '{"juste": false, "manque": "Compare l’ordre des calculs dans A et dans B."}'
        : '{"juste": true, "manque": ""}';
    });
    const { student, session } = await atWorksheet();
    await fillWorksheet(student.id, session, M01_F1);

    const res = await submit(student.id, session.id);

    assert.strictEqual(res.data.result.marks['M01-f1-ex4-e'], false);
    // le retour de l'IA s'affiche à la place de l'indice
    assert.strictEqual(res.data.result.hints['M01-f1-ex4-e'], undefined);
    const answer = await Answer.where({ question_ref: 'M01-f1-ex4-e' }).first();
    assert.strictEqual(answer?.feedback, 'Compare l’ordre des calculs dans A et dans B.');
    assert.strictEqual(
      res.data.result.feedback['M01-f1-ex4-e'],
      'Compare l’ordre des calculs dans A et dans B.',
    );
    // un message qui donne une réponse attendue de l'exercice n'est pas montré
    assert.strictEqual(res.data.result.marks['M01-f1-ex4-c'], false);
    assert.strictEqual(res.data.result.feedback['M01-f1-ex4-c'], undefined);
    assert.match(res.data.result.exerciseHints[4], /chaque étape/);
    // l'IA reçoit l'énoncé, le corrigé, la question et la réponse ; jamais le nom ni l'adresse
    const prompts = JSON.stringify(sent);
    assert.match(prompts, /Corrigé/);
    assert.match(prompts, /mon calcul/);
    assert.doesNotMatch(prompts, /Léo|leo@example\.com/);
  });

  it('ne montre pas une piste qui donne un terme attendu du corrigé (H01, séance 1003)', async () => {
    let feedback = 'Pense à l’Empire ottoman pour le génocide.';
    fakeAi((prompt) =>
      prompt.includes('Corrige ici les phrases fausses')
        ? JSON.stringify({ juste: false, manque: feedback })
        : '{"juste": true, "manque": ""}',
    );
    const { student, session } = await atWorksheet('H01');
    for (const q of session.worksheet.questions) {
      const value = q.ref === 'H01-f1-ex3-f' ? 'la guerre a commencé en 1914' : 'x';
      await save(student.id, session.id, q.ref, q.kind === 'check' ? [0] : value);
    }

    const res = await submit(student.id, session.id);

    assert.strictEqual(res.data.result.marks['H01-f1-ex3-f'], false);
    assert.strictEqual(res.data.result.feedback['H01-f1-ex3-f'], undefined);
    // le retour caché, l'aide de l'exercice s'affiche : l'indice générique de sa première
    // question à revoir, sous l'exercice
    assert.strictEqual(
      res.data.result.exerciseHints[3],
      'Relis les définitions de la fiche de cours.',
    );
    // gardée en base telle que l'IA l'a donnée
    const row = await Answer.where({ question_ref: 'H01-f1-ex3-f' }).first();
    assert.strictEqual(row?.feedback, feedback);

    // une piste qui ne donne rien est montrée
    feedback = 'Une des phrases fausses n’est pas encore corrigée.';
    await save(student.id, session.id, 'H01-f1-ex3-f', 'la guerre a commencé en 1914.');
    const second = await submit(student.id, session.id);
    assert.strictEqual(second.data.result.feedback['H01-f1-ex3-f'], feedback);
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
});
