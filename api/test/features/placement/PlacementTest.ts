import { dev } from '@igojs/server';
import assert from 'assert';

import { getPlacementSheet } from '../../../app/features/placement/placement.content';
import type { SubjectCode } from '../../../app/features/tracks/tracks.service';
import type { Question } from '../../../app/features/tracks/worksheet';
import Follower from '../../../app/models/Follower';
import type { Access } from '../../../app/models/Follower';
import Placement from '../../../app/models/Placement';
import PlacementAnswer from '../../../app/models/PlacementAnswer';
import User from '../../../app/models/User';
import { isRemedialChapter } from '../../../app/shared/chapter-codes';

dev.test();

const agent = dev.agent;
const TRACK = 'cm1-2026-2027';

const createStudent = (track = TRACK) =>
  User.create({
    role: 'student',
    email: 'lina@example.com',
    first_name: 'Lina',
    track,
    avatar: 'fox',
    onboarded_at: new Date(),
  });

const createAdult = () =>
  User.create({ role: 'follower', email: 'adulte@example.com', first_name: 'Sam' });

const sheet = (subject: SubjectCode = 'maths') => getPlacementSheet(TRACK, subject)!;

const get = (userId: number) => agent.get('/api/placement/current', { session: { userId } });

const save = (userId: number, number: number, answers: unknown[]) =>
  agent.put(`/api/placement/current/exercises/${number}`, {
    session: { userId },
    body: { answers },
  });

const finish = (userId: number) =>
  agent.post('/api/placement/current/finish', { session: { userId } });

// La bonne réponse à une question : une liste se saisit d'un coup, séparée par des virgules
const rightAnswer = (question: Question) =>
  question.format === 'liste'
    ? (question.listItems ?? []).map((forms) => forms[0] ?? '').join(', ')
    : (question.expected?.[0] ?? '');

// Les réponses d'un exercice : justes ou fausses, avec un temps de réponse
const answersFor = (number: number, right: boolean, ms = 1000, subject: SubjectCode = 'maths') =>
  sheet(subject)
    .exercises.find((e) => e.number === number)!
    .questions.map((q) => ({
      ref: q.ref,
      value: right ? rightAnswer(q) : 'réponse fausse',
      ms,
    }));

const fillAll = async (
  userId: number,
  right: boolean,
  ms = 1000,
  subject: SubjectCode = 'maths',
) => {
  for (const exercise of sheet(subject).exercises) {
    await save(userId, exercise.number, answersFor(exercise.number, right, ms, subject));
  }
};

// Un adulte qui suit l'élève, au niveau d'accès donné
const follow = async (studentId: number, access: Access) => {
  const adult = await User.create({ role: 'follower', email: `${access}@example.com` });
  await Follower.create({
    student_id: studentId,
    user_id: adult.id,
    email: adult.email!,
    access,
    status: 'accepted',
  });
  return adult;
};

const family = (userId: number) => agent.get('/api/family', { session: { userId } });

describe('api/placement', function () {
  describe('GET /api/placement/current', function () {
    it('sert le bilan de maths à un élève de CM1 qui débute', async () => {
      const student = await createStudent();

      const res = await get(student.id);

      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.data.subject, 'maths');
      assert.strictEqual(res.data.exercises.length, sheet().exercises.length);
      assert.deepStrictEqual(res.data.done, []);
      assert.ok(res.data.introHtml.length > 0);
    });

    it('ne laisse filer ni réponse attendue, ni chapitre visé, ni budget', async () => {
      const student = await createStudent();

      const res = await get(student.id);

      const body = JSON.stringify(res.data);
      assert.ok(!body.includes('expected'));
      assert.ok(!body.includes('entry'));
      assert.ok(!body.includes('chapter'));
      assert.ok(!body.includes('budget'));
      assert.ok(!body.includes('M0a'));
    });

    it('répond 404 sur un parcours sans bilan', async () => {
      const student = await createStudent('3eme-2026-2027');

      const res = await get(student.id);

      assert.strictEqual(res.statusCode, 404);
      assert.strictEqual(res.data.type, '/problems/no-placement');
    });

    it('répond 403 à un adulte', async () => {
      const parent = await createAdult();

      const res = await get(parent.id);

      assert.strictEqual(res.statusCode, 403);
      assert.strictEqual(res.data.type, '/problems/students-only');
    });

    it('répond 401 sans session', async () => {
      const res = await agent.get('/api/placement/current');

      assert.strictEqual(res.statusCode, 401);
    });
  });

  describe('PUT /api/placement/current/exercises/:number', function () {
    it('enregistre les réponses et dit où en est le bilan', async () => {
      const student = await createStudent();

      const res = await save(student.id, 1, answersFor(1, true));

      assert.strictEqual(res.statusCode, 200);
      assert.deepStrictEqual(res.data.done, [1]);
      const rows = await PlacementAnswer.where({ student_id: student.id }).list();
      assert.strictEqual(rows.length, answersFor(1, true).length);
      assert.ok(rows.every((r) => r.correct === true));
    });

    it('garde une ligne par question, même laissée vide', async () => {
      const student = await createStudent();
      const questions = answersFor(1, true);

      await save(
        student.id,
        1,
        questions.map((a, i) => (i === 0 ? { ...a, value: null, ms: null } : a)),
      );

      const rows = await PlacementAnswer.where({ student_id: student.id }).list();
      assert.strictEqual(rows.length, questions.length);
      const empty = rows.find((r) => r.value === null);
      assert.ok(empty);
      assert.strictEqual(empty.correct, null);
    });

    it('reprend le bilan là où il s’est arrêté', async () => {
      const student = await createStudent();

      await save(student.id, 1, answersFor(1, true));
      await save(student.id, 2, answersFor(2, true));
      const res = await get(student.id);

      assert.deepStrictEqual(res.data.done, [1, 2]);
    });

    it('refuse une réponse qui n’est pas de cet exercice', async () => {
      const student = await createStudent();

      const res = await save(student.id, 1, answersFor(2, true));

      assert.strictEqual(res.statusCode, 400);
    });

    it('répond 404 sur un exercice inconnu', async () => {
      const student = await createStudent();

      const res = await save(student.id, 99, []);

      assert.strictEqual(res.statusCode, 404);
      assert.strictEqual(res.data.type, '/problems/unknown-exercise');
    });

    it('refuse une référence mal formée', async () => {
      const student = await createStudent();

      const res = await save(student.id, 1, [{ ref: 'M01-f1-ex1-a', value: '7', ms: 100 }]);

      assert.strictEqual(res.statusCode, 400);
    });

    it('répond 403 à un adulte', async () => {
      const parent = await createAdult();

      const res = await save(parent.id, 1, []);

      assert.strictEqual(res.statusCode, 403);
    });
  });

  describe('POST /api/placement/current/finish', function () {
    it('refuse de finir un bilan incomplet', async () => {
      const student = await createStudent();
      await save(student.id, 1, answersFor(1, true));

      const res = await finish(student.id);

      assert.strictEqual(res.statusCode, 409);
      assert.strictEqual(res.data.type, '/problems/incomplete-placement');
    });

    it('annonce un chapitre de la matière du bilan, pas d’une autre', async () => {
      const student = await createStudent();
      await fillAll(student.id, true, 500);
      await finish(student.id);
      // la matière suivante : son bilan répond pour elle
      await fillAll(student.id, false, 1000, 'francais');

      const res = await finish(student.id);

      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.data.chapter.subject, 'francais');
    });

    it('rejoue le résultat quand un second onglet finit le même bilan', async () => {
      const student = await createStudent();
      await fillAll(student.id, false);

      const premier = await finish(student.id);
      const second = await finish(student.id);

      assert.strictEqual(premier.statusCode, 200);
      assert.strictEqual(second.statusCode, 200);
      assert.strictEqual(second.data.chapter.code, premier.data.chapter.code);
    });

    it('ne remonte aucun chapitre quand tout est juste et rapide', async () => {
      const student = await createStudent();
      await fillAll(student.id, true, 500);

      const res = await finish(student.id);

      assert.strictEqual(res.statusCode, 200);
      const placement = await Placement.where({ student_id: student.id }).first();
      assert.deepStrictEqual(placement!.raised, []);
      assert.ok(placement!.finished_at);
    });

    it('remonte les chapitres des exercices ratés, et les met en tête', async () => {
      const student = await createStudent();
      await fillAll(student.id, false);

      const res = await finish(student.id);

      assert.strictEqual(res.statusCode, 200);
      const placement = await Placement.where({ student_id: student.id }).first();
      const raised = placement!.raised!.map((r) => r.chapter);
      assert.ok(raised.includes('M0a'));
      assert.ok(raised.every((c, i) => raised.indexOf(c) === i));
      assert.strictEqual(res.data.chapter.code, raised[0]);
    });

    it('ne remonte rien pour une seule réponse à revoir dans un exercice', async () => {
      const student = await createStudent();
      for (const exercise of sheet().exercises) {
        const answers = answersFor(exercise.number, true);
        if (exercise.number === 1 && answers.length > 1) {
          answers[0]!.value = 'réponse fausse';
        }
        await save(student.id, exercise.number, answers);
      }

      await finish(student.id);

      const placement = await Placement.where({ student_id: student.id }).first();
      assert.deepStrictEqual(placement!.raised, []);
    });

    it('ne propose pas un chapitre de rattrapage que le bilan n’a pas remonté', async () => {
      const student = await createStudent();
      await fillAll(student.id, true);

      const res = await finish(student.id);

      assert.strictEqual(res.statusCode, 200);
      assert.ok(!isRemedialChapter(res.data.chapter.code));
    });

    it('classe « reconstruit » une réponse juste mais trop lente', async () => {
      const student = await createStudent();
      await fillAll(student.id, true, 60_000);

      await finish(student.id);

      const placement = await Placement.where({ student_id: student.id }).first();
      const slow = placement!.raised!.filter((r) => r.cause === 'slow');
      assert.ok(slow.length > 0);
    });

    it('passe au bilan de l\u2019autre mati\u00e8re, puis n\u2019en propose plus aucun', async () => {
      const student = await createStudent();
      await fillAll(student.id, true, 500);
      await finish(student.id);

      // le bilan de maths est pass\u00e9 : le CM1 garde celui de fran\u00e7ais (US-59)
      const ensuite = await get(student.id);
      assert.strictEqual(ensuite.statusCode, 200);
      assert.strictEqual(ensuite.data.subject, 'francais');

      await fillAll(student.id, true, 500, 'francais');
      await finish(student.id);

      const res = await get(student.id);

      assert.strictEqual(res.statusCode, 404);
    });

    it('répond 403 à un adulte', async () => {
      const parent = await createAdult();

      const res = await finish(parent.id);

      assert.strictEqual(res.statusCode, 403);
    });
  });

  describe('le bilan ne se saute pas', function () {
    it('refuse de lancer une séance de la matière tant qu’il n’est pas passé', async () => {
      const student = await createStudent();

      const res = await agent.post('/api/study-sessions', {
        session: { userId: student.id },
        body: { chapter: 'M01', origin: 'chosen' },
      });

      assert.strictEqual(res.statusCode, 409);
      assert.strictEqual(res.data.type, '/problems/placement-first');
    });

    it('prend le rang d’une séance, décidé par l’équilibrage des matières', async () => {
      const student = await createStudent();
      await fillAll(student.id, true, 500);
      await finish(student.id);

      const res = await agent.get('/api/today', { session: { userId: student.id } });

      // la séance 1 reste un chapitre de maths, le bilan de français tient le rang 2
      assert.strictEqual(res.data.placement.code, 'francais');
      assert.strictEqual(res.data.placement.position, 1);
      assert.strictEqual(res.data.sessions.length, 1);
      assert.strictEqual(res.data.sessions[0].chapter.subject, 'maths');
    });

    it('tient le premier rang tant qu’aucune matière n’est placée', async () => {
      const student = await createStudent();

      const res = await agent.get('/api/today', { session: { userId: student.id } });

      assert.strictEqual(res.data.placement.code, 'maths');
      assert.strictEqual(res.data.placement.position, 0);
      assert.deepStrictEqual(res.data.sessions, []);
    });

    it('laisse lancer la séance une fois le bilan terminé', async () => {
      const student = await createStudent();
      await fillAll(student.id, true, 500);
      await finish(student.id);

      const res = await agent.post('/api/study-sessions', {
        session: { userId: student.id },
        body: { chapter: 'M01', origin: 'chosen' },
      });

      assert.strictEqual(res.statusCode, 201);
    });
  });

  describe('ce que le parent en voit', function () {
    it('montre le bilan et ce qu’il a mis en tête, en suivi complet', async () => {
      const student = await createStudent();
      await fillAll(student.id, false);
      await finish(student.id);
      const adult = await follow(student.id, 'full');

      const res = await family(adult.id);

      assert.strictEqual(res.statusCode, 200);
      const [placement] = res.data.students[0].full.placements;
      assert.strictEqual(placement.subject, 'maths');
      assert.strictEqual(placement.subjectName, 'Mathématiques');
      assert.ok(placement.raised.length > 0);
      assert.strictEqual(placement.raised[0].said, 'à revoir');
      assert.ok(placement.raised[0].chapter.title);
    });

    it('dit « pas encore automatique » d’une réponse juste mais lente', async () => {
      const student = await createStudent();
      await fillAll(student.id, true, 60_000);
      await finish(student.id);
      const adult = await follow(student.id, 'full');

      const res = await family(adult.id);

      const [placement] = res.data.students[0].full.placements;
      assert.ok(
        placement.raised.some((r: { said: string }) => r.said.includes('pas encore automatique')),
      );
    });

    it('ne montre jamais un temps de réponse', async () => {
      const student = await createStudent();
      await fillAll(student.id, true, 60_000);
      await finish(student.id);
      const adult = await follow(student.id, 'full');

      const res = await family(adult.id);

      const body = JSON.stringify(res.data);
      assert.ok(!body.includes('60000'));
      assert.ok(!body.includes('responseMs'));
      assert.ok(!body.includes('response_ms'));
      assert.ok(!body.includes('cause'));
    });

    it('ne montre rien du bilan en encouragement', async () => {
      const student = await createStudent();
      await fillAll(student.id, false);
      await finish(student.id);
      const adult = await follow(student.id, 'encouragement');

      const res = await family(adult.id);

      assert.strictEqual(res.data.students[0].full, null);
    });
  });
});
