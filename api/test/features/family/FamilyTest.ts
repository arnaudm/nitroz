import { dev } from '@igojs/server';
import assert from 'assert';

import Answer from '../../../app/models/Answer';
import Attempt from '../../../app/models/Attempt';
import ChapterProgress from '../../../app/models/ChapterProgress';
import Confusion from '../../../app/models/Confusion';
import Follower from '../../../app/models/Follower';
import type { Access } from '../../../app/models/Follower';
import Reward from '../../../app/models/Reward';
import StudySchedule from '../../../app/models/StudySchedule';
import StudySession from '../../../app/models/StudySession';
import User from '../../../app/models/User';
import { parisToday } from '../../../app/shared/dates';

dev.test();

const agent = dev.agent;

const createStudent = async () => {
  const student = await User.create({
    role: 'student',
    email: 'leo@example.com',
    first_name: 'Léo',
    avatar: 'fox',
    track: '3eme-2026-2027',
    onboarded_at: new Date(),
  });
  await StudySchedule.create({
    student_id: student.id,
    days: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'],
    since: parisToday(),
  });
  return student;
};

const follow = async (studentId: number, access: Access = 'full') => {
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

// Une séance terminée aujourd'hui, avec ses essais
const finishSession = async (studentId: number, chapter: string, scores: number[]) => {
  const session = await StudySession.create({
    student_id: studentId,
    track: '3eme-2026-2027',
    chapter,
    worksheet: 1,
    kind: 'new',
    origin: 'suggested',
    step: 'summary',
    finished_at: new Date(),
    day: parisToday(),
  });
  for (const [i, score] of scores.entries()) {
    await Attempt.create({
      study_session_id: session.id,
      number: i + 1,
      submitted_at: new Date(),
      score,
      passed: score >= 80,
    });
  }
  return session;
};

const getFamily = (userId: number) => agent.get('/api/family', { session: { userId } });

const createConfusion = (studentId: number) =>
  Confusion.create({
    student_id: studentId,
    track: '3eme-2026-2027',
    chapter: 'M01',
    box_ref: 'M01-c1',
    box_label: 'Dans quel ordre calculer ?',
    level: 1,
  });

describe('api/family', function () {
  describe('GET /api/family', function () {
    it('donne au suivi complet la semaine, la série, la récompense, les blocages, les points pas compris et les séances', async () => {
      const student = await createStudent();
      const parent = await follow(student.id);
      await finishSession(student.id, 'M01', [100]);
      await finishSession(student.id, 'F01', [40, 50, 60]);
      await ChapterProgress.create({
        student_id: student.id,
        track: '3eme-2026-2027',
        chapter: 'M01',
        stars: 1,
      });
      await Reward.create({ student_id: student.id, label: 'Un film', at_session: 5 });
      await Reward.create({
        student_id: student.id,
        label: 'Une sortie',
        at_session: 1,
        reached_at: new Date(),
      });
      await Confusion.create({
        student_id: student.id,
        track: '3eme-2026-2027',
        chapter: 'M01',
        box_ref: 'M01-c1',
        box_label: 'Dans quel ordre calculer ?',
        level: 2,
      });

      const res = await getFamily(parent.id);

      assert.strictEqual(res.statusCode, 200);
      const [leo] = res.data.students;
      assert.strictEqual(leo.firstName, 'Léo');
      assert.strictEqual(leo.access, 'full');
      assert.deepStrictEqual(leo.track, { name: '3ème, 2026-2027', exam: 'Brevet 2027' });
      assert.strictEqual(leo.week.done, 2);
      assert.strictEqual(leo.streak.days, 1);
      assert.strictEqual(leo.stars, 1);
      assert.strictEqual(leo.full.sessionsTotal, 2);
      assert.strictEqual(leo.full.trajectory.exam, '2027-06-24');
      assert.strictEqual(leo.full.trajectory.until, 'exam');
      assert.strictEqual(leo.full.trajectory.started, 2);
      assert.ok(leo.full.trajectory.total > 100);
      assert.deepStrictEqual(leo.full.reward, { label: 'Un film', sessionsLeft: 3 });
      assert.deepStrictEqual(leo.full.rewardsToGive, [{ label: 'Une sortie' }]);
      assert.deepStrictEqual(
        leo.full.blocked.map((b: { chapter: { code: string }; score: number }) => [
          b.chapter.code,
          b.score,
        ]),
        [['F01', 60]],
      );
      assert.strictEqual(leo.full.confusions[0].label, 'Dans quel ordre calculer ?');
      assert.strictEqual(leo.full.confusions[0].chapter.code, 'M01');
      assert.strictEqual(leo.full.confusions[0].seen, false);
      assert.deepStrictEqual(
        leo.full.recent.map((s: { chapter: { code: string } }) => s.chapter.code),
        ['F01', 'M01'],
      );
    });

    it('ne compte pas comme blocage une feuille réussie puis reprise moins bien', async () => {
      const student = await createStudent();
      const parent = await follow(student.id);
      await finishSession(student.id, 'M01', [90, 50, 60]);

      const res = await getFamily(parent.id);

      assert.deepStrictEqual(res.data.students[0].full.blocked, []);
    });

    it('compte un chapitre commencé dès qu’une séance y est lancée, même abandonnée', async () => {
      const student = await createStudent();
      const parent = await follow(student.id);
      await finishSession(student.id, 'M01', [100]);
      await ChapterProgress.create({
        student_id: student.id,
        track: '3eme-2026-2027',
        chapter: 'M01',
        stars: 1,
      });
      const launch = (chapter: string, abandoned_at: Date | null) =>
        StudySession.create({
          student_id: student.id,
          track: '3eme-2026-2027',
          chapter,
          worksheet: 1,
          kind: 'new',
          origin: 'suggested',
          step: 'lesson',
          abandoned_at,
        });
      await launch('F01', new Date());
      await launch('H01', null);

      const res = await getFamily(parent.id);
      const detail = await agent.get(`/api/family/students/${student.id}`, {
        session: { userId: parent.id },
      });

      const [leo] = res.data.students;
      assert.strictEqual(leo.chaptersStarted, 3);
      assert.deepStrictEqual(
        leo.chapters.map((c: { chapter: { code: string } }) => c.chapter.code),
        ['F01', 'H01', 'M01'],
      );
      assert.strictEqual(leo.full.trajectory.started, 3);
      const started = detail.data.subjects
        .flatMap((s: { chapters: { chapter: { code: string }; started: boolean }[] }) => s.chapters)
        .filter((c: { started: boolean }) => c.started)
        .map((c: { chapter: { code: string } }) => c.chapter.code);
      assert.deepStrictEqual(started, ['M01', 'F01', 'H01']);
    });

    it('ne donne à l’encouragement que la semaine, la série et les étoiles', async () => {
      const student = await createStudent();
      const mamie = await follow(student.id, 'encouragement');
      await finishSession(student.id, 'M01', [100]);

      const res = await getFamily(mamie.id);

      assert.strictEqual(res.statusCode, 200);
      const [leo] = res.data.students;
      assert.strictEqual(leo.access, 'encouragement');
      assert.strictEqual(leo.week.done, 1);
      assert.deepStrictEqual(
        leo.weekSessions.map((s: { chapter: { code: string } }) => s.chapter.code),
        ['M01'],
      );
      assert.strictEqual(leo.full, null);
    });

    it('n’affiche pas un élève dont l’invitation n’est pas acceptée', async () => {
      const student = await createStudent();
      const parent = await follow(student.id);
      await Follower.update({ status: 'invited' });

      const res = await getFamily(parent.id);

      assert.deepStrictEqual(res.data.students, []);
    });

    it('répond 403 à un élève', async () => {
      const student = await createStudent();

      const res = await getFamily(student.id);

      assert.strictEqual(res.statusCode, 403);
    });

    it('répond 401 sans session', async () => {
      const res = await agent.get('/api/family');

      assert.strictEqual(res.statusCode, 401);
    });
  });

  describe('POST /api/family/confusions/:id/seen', function () {
    it('marque le point comme vu', async () => {
      const student = await createStudent();
      const parent = await follow(student.id);
      const confusion = await createConfusion(student.id);

      const res = await agent.post(`/api/family/confusions/${confusion.id}/seen`, {
        session: { userId: parent.id },
      });

      assert.strictEqual(res.statusCode, 204);
      assert.ok((await Confusion.find(confusion.id))?.seen_by_parent_at);
    });

    it('répond 403 à un adulte en encouragement', async () => {
      const student = await createStudent();
      const mamie = await follow(student.id, 'encouragement');
      const confusion = await createConfusion(student.id);

      const res = await agent.post(`/api/family/confusions/${confusion.id}/seen`, {
        session: { userId: mamie.id },
      });

      assert.strictEqual(res.statusCode, 403);
    });

    it('répond 403 à un adulte qui ne suit pas l’élève', async () => {
      const student = await createStudent();
      const confusion = await createConfusion(student.id);
      const other = await User.create({ role: 'follower', email: 'autre@example.com' });

      const res = await agent.post(`/api/family/confusions/${confusion.id}/seen`, {
        session: { userId: other.id },
      });

      assert.strictEqual(res.statusCode, 403);
    });

    it('répond 404 pour un point inconnu', async () => {
      const student = await createStudent();
      const parent = await follow(student.id);

      const res = await agent.post('/api/family/confusions/999999/seen', {
        session: { userId: parent.id },
      });

      assert.strictEqual(res.statusCode, 404);
    });

    it('refuse un identifiant qui n’est pas un nombre', async () => {
      const student = await createStudent();
      const parent = await follow(student.id);

      const res = await agent.post('/api/family/confusions/abc/seen', {
        session: { userId: parent.id },
      });

      assert.strictEqual(res.statusCode, 400);
    });

    it('répond 401 sans session', async () => {
      const res = await agent.post('/api/family/confusions/1/seen');

      assert.strictEqual(res.statusCode, 401);
    });
  });

  describe('GET /api/family/students/:id/chapters/:code', function () {
    it('ouvre le cours et le corrigé des seules feuilles faites, quel que soit le niveau', async () => {
      const student = await createStudent();
      const mamie = await follow(student.id, 'encouragement');
      await finishSession(student.id, 'M01', [100]);
      await ChapterProgress.create({
        student_id: student.id,
        track: '3eme-2026-2027',
        chapter: 'M01',
        stars: 1,
      });

      const res = await agent.get(`/api/family/students/${student.id}/chapters/M01`, {
        session: { userId: mamie.id },
      });

      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.data.chapter.code, 'M01');
      assert.strictEqual(res.data.stars, 1);
      assert.match(res.data.lessonHtml, /class="box/);
      const [one, two] = res.data.worksheets;
      assert.strictEqual(one.done, true);
      // la feuille corrigée : la feuille, ses réponses attendues, « Pour le parent »
      assert.match(one.answerKey.html, /Exercice 1[\s\S]*Corrigé de l’exercice 1/);
      assert.strictEqual(one.answerKey.expected['M01-f1-ex1-a'].html, '17');
      assert.ok(one.answerKey.questions.some((q: { ref: string }) => q.ref === 'M01-f1-ex1-a'));
      assert.doesNotMatch(JSON.stringify(one.answerKey.questions), /"(expected|correct|entry)"/);
      // la feuille 2 n'est pas faite : son corrigé ne part pas
      assert.deepStrictEqual(two, {
        number: 2,
        done: false,
        answerKey: null,
        answerKeyPdf: null,
      });
      assert.strictEqual(
        one.answerKeyPdf,
        `/api/family/students/${student.id}/chapters/M01/answer-keys/1`,
      );
      const done = await agent.get(one.answerKeyPdf, { session: { userId: mamie.id } });
      assert.strictEqual(done.statusCode, 200);
      const notYet = await agent.get(
        `/api/family/students/${student.id}/chapters/M01/answer-keys/2`,
        { session: { userId: mamie.id } },
      );
      assert.strictEqual(notYet.statusCode, 403);
    });

    it('ne montre rien d’un chapitre pas commencé', async () => {
      const student = await createStudent();
      const parent = await follow(student.id);

      const res = await agent.get(`/api/family/students/${student.id}/chapters/M02`, {
        session: { userId: parent.id },
      });

      assert.strictEqual(res.statusCode, 404);
    });

    it('répond 403 à un adulte qui ne suit pas l’élève', async () => {
      const student = await createStudent();
      await finishSession(student.id, 'M01', [100]);
      const other = await User.create({ role: 'follower', email: 'autre@example.com' });

      const res = await agent.get(`/api/family/students/${student.id}/chapters/M01`, {
        session: { userId: other.id },
      });

      assert.strictEqual(res.statusCode, 403);
    });

    it('refuse un code de chapitre mal formé', async () => {
      const student = await createStudent();
      const parent = await follow(student.id);

      const res = await agent.get(`/api/family/students/${student.id}/chapters/..%2Fx`, {
        session: { userId: parent.id },
      });

      assert.strictEqual(res.statusCode, 400);
    });

    it('répond 401 sans session', async () => {
      const res = await agent.get('/api/family/students/1/chapters/M01');

      assert.strictEqual(res.statusCode, 401);
    });
  });

  describe('GET /api/family/students/:id', function () {
    it('donne chaque chapitre du programme, ses séances, chaque essai et chaque réponse', async () => {
      const student = await createStudent();
      const parent = await follow(student.id);
      const session = await finishSession(student.id, 'M01', [50]);
      const attempt = (await Attempt.where({ study_session_id: session.id }).first())!;
      await Answer.create({
        attempt_id: attempt.id,
        question_ref: 'M01-f1-ex4-e',
        question_label: 'Pourquoi A et B ne sont-ils pas égaux ?',
        value: 'parce que',
        correct: false,
        graded_by: 'ai',
        feedback: 'Il faut dire que la multiplication passe avant.',
      });

      const res = await agent.get(`/api/family/students/${student.id}`, {
        session: { userId: parent.id },
      });

      assert.strictEqual(res.statusCode, 200);
      const maths = res.data.subjects.find((s: { code: string }) => s.code === 'maths');
      const m01 = maths.chapters.find(
        (c: { chapter: { code: string } }) => c.chapter.code === 'M01',
      );
      const m02 = maths.chapters.find(
        (c: { chapter: { code: string } }) => c.chapter.code === 'M02',
      );
      assert.strictEqual(m01.started, true);
      assert.strictEqual(m02.started, false);
      const [essai] = m01.sessions[0].attempts;
      assert.strictEqual(essai.score, 50);
      assert.deepStrictEqual(essai.answers[0], {
        ref: 'M01-f1-ex4-e',
        label: 'Pourquoi A et B ne sont-ils pas égaux ?',
        value: 'parce que',
        correct: false,
        gradedBy: 'ai',
        feedback: 'Il faut dire que la multiplication passe avant.',
      });
    });

    it('répond 403 en encouragement', async () => {
      const student = await createStudent();
      const mamie = await follow(student.id, 'encouragement');

      const res = await agent.get(`/api/family/students/${student.id}`, {
        session: { userId: mamie.id },
      });

      assert.strictEqual(res.statusCode, 403);
    });

    it('répond 403 à un adulte qui ne suit pas l’élève', async () => {
      const student = await createStudent();
      const other = await User.create({ role: 'follower', email: 'autre@example.com' });

      const res = await agent.get(`/api/family/students/${student.id}`, {
        session: { userId: other.id },
      });

      assert.strictEqual(res.statusCode, 403);
    });

    it('refuse un identifiant qui n’est pas un nombre', async () => {
      const student = await createStudent();
      const parent = await follow(student.id);

      const res = await agent.get('/api/family/students/abc', { session: { userId: parent.id } });

      assert.strictEqual(res.statusCode, 400);
    });
  });
});
