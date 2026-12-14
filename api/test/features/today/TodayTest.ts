import { dev } from '@igojs/server';
import assert from 'assert';

import { getWorksheetForm } from '../../../app/features/tracks/chapters.service';
import Answer from '../../../app/models/Answer';
import Attempt from '../../../app/models/Attempt';
import ChapterProgress from '../../../app/models/ChapterProgress';
import Reward from '../../../app/models/Reward';
import StudySchedule from '../../../app/models/StudySchedule';
import StudySession from '../../../app/models/StudySession';
import User from '../../../app/models/User';
import { addDays, mondayOf, parisToday, parisTodayYmd } from '../../../app/shared/dates';

dev.test();

const agent = dev.agent;
const TRACK = '3eme-2026-2027';

const createStudent = async () => {
  const student = await User.create({
    role: 'student',
    email: 'leo@example.com',
    first_name: 'Léo',
    track: TRACK,
    avatar: 'fox',
    onboarded_at: new Date(),
  });
  await StudySchedule.create({
    student_id: student.id,
    days: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'],
    // depuis lundi : toute la semaine compte, quel que soit le jour du test
    since: new Date(`${mondayOf(parisTodayYmd())}T00:00:00`),
  });
  return student;
};

const getToday = (userId: number) => agent.get('/api/today', { session: { userId } });

// Une séance terminée aujourd'hui sur ce chapitre, sa première étoile gagnée
const finishSession = async (studentId: number, chapter: string) => {
  const session = await StudySession.create({
    student_id: studentId,
    track: TRACK,
    chapter,
    worksheet: 1,
    kind: 'new',
    origin: 'suggested',
    step: 'summary',
    finished_at: new Date(),
    day: parisToday(),
  });
  await Attempt.create({ study_session_id: session.id, number: 1, score: 90, passed: true });
  await ChapterProgress.create({
    student_id: studentId,
    track: TRACK,
    chapter,
    stars: 1,
    next_kind: 'worksheet2',
    due_on: new Date(`${addDays(parisTodayYmd(), 2)}T00:00:00`),
  });
  return session;
};

describe('api/today', function () {
  describe('GET /api/today', function () {
    it('propose deux chapitres à un élève qui débute', async () => {
      const student = await createStudent();

      const res = await getToday(student.id);

      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.data.firstName, 'Léo');
      assert.deepStrictEqual(res.data.week, { done: 0, planned: 14 });
      assert.strictEqual(res.data.reward, null);

      const [first, second] = res.data.sessions;
      assert.strictEqual(res.data.sessions.length, 2);
      assert.strictEqual(first.status, 'todo');
      assert.strictEqual(first.kind, 'new');
      assert.deepStrictEqual(first.chapter, {
        code: 'M01',
        title: 'Calculs de base : priorités, relatifs, fractions',
        subject: 'maths',
        subjectName: 'Mathématiques',
      });
      assert.deepStrictEqual(first.program, [
        'Les priorités opératoires',
        'Les nombres relatifs',
        'Les fractions',
      ]);
      assert.deepStrictEqual(first.exercises[0], {
        label: 'Exercice 1',
        title: 'Échauffement : les priorités',
        done: false,
      });
      // feuille de 15 min et fiche de cours
      assert.strictEqual(first.minutes, 25);
      assert.notStrictEqual(second.chapter.code, first.chapter.code);
    });

    it('montre la séance faite aujourd’hui, puis la suivante', async () => {
      const student = await createStudent();
      const session = await StudySession.create({
        student_id: student.id,
        track: TRACK,
        chapter: 'F01',
        worksheet: 1,
        kind: 'new',
        origin: 'suggested',
        step: 'summary',
        finished_at: new Date(),
        day: parisToday(),
      });
      await Attempt.create({ study_session_id: session.id, number: 1, score: 85, passed: true });
      await ChapterProgress.create({
        student_id: student.id,
        track: TRACK,
        chapter: 'F01',
        stars: 1,
        next_kind: 'worksheet2',
        due_on: parisToday(),
      });

      const res = await getToday(student.id);

      const [done, next] = res.data.sessions;
      assert.strictEqual(done.status, 'done');
      assert.strictEqual(done.chapter.code, 'F01');
      assert.strictEqual(done.stars, 1);
      assert.strictEqual(done.score, 85);
      assert.strictEqual(done.passed, true);
      assert.strictEqual(next.status, 'todo');
      assert.notStrictEqual(next.chapter.code, 'F01');
      assert.deepStrictEqual(res.data.week.done, 1);
      assert.strictEqual(
        res.data.streak.week.find((d: { today: boolean }) => d.today).state,
        'done',
      );
    });

    it('reprend la séance en cours', async () => {
      const student = await createStudent();
      await StudySession.create({
        student_id: student.id,
        track: TRACK,
        chapter: 'M02',
        worksheet: 1,
        kind: 'new',
        origin: 'chosen',
        step: 'worksheet',
      });

      const res = await getToday(student.id);

      assert.strictEqual(res.data.sessions[0].status, 'ongoing');
      assert.strictEqual(res.data.sessions[0].chapter.code, 'M02');
      assert.strictEqual(res.data.sessions[0].step, 'worksheet');
    });

    it('coche les exercices déjà remplis de la séance en cours', async () => {
      const student = await createStudent();
      const session = await StudySession.create({
        student_id: student.id,
        track: TRACK,
        chapter: 'M01',
        worksheet: 1,
        kind: 'new',
        origin: 'suggested',
        step: 'worksheet',
      });
      const attempt = await Attempt.create({ study_session_id: session.id, number: 1 });
      const form = getWorksheetForm(TRACK, 'M01', 1)!;
      for (const q of form.questions.filter((x) => x.ref.includes('-ex1-'))) {
        await Answer.create({
          attempt_id: attempt.id,
          question_ref: q.ref,
          question_label: q.label,
          value: q.kind === 'check' ? [0] : '1',
        });
      }
      // l'exercice 2 commencé seulement
      const [first] = form.questions.filter((q) => q.ref.includes('-ex2-') && q.required);
      await Answer.create({
        attempt_id: attempt.id,
        question_ref: first.ref,
        question_label: first.label,
        value: first.kind === 'check' ? [0] : '1',
      });

      const res = await getToday(student.id);

      const done = res.data.sessions[0].exercises.map((e: { done: boolean }) => e.done);
      assert.deepStrictEqual(done.slice(0, 3), [true, false, false]);
    });

    it('coche tous les exercices une fois la feuille rendue', async () => {
      const student = await createStudent();
      await StudySession.create({
        student_id: student.id,
        track: TRACK,
        chapter: 'M01',
        worksheet: 1,
        kind: 'new',
        origin: 'suggested',
        step: 'result',
      });

      const res = await getToday(student.id);

      const { exercises } = res.data.sessions[0];
      assert.ok(exercises.length > 0);
      assert.ok(exercises.every((e: { done: boolean }) => e.done));
    });

    it('montre la prochaine récompense des parents et les séances qui restent', async () => {
      const student = await createStudent();
      await Reward.create({
        student_id: student.id,
        label: 'Choisir le film du soir',
        at_session: 7,
      });
      await Reward.create({ student_id: student.id, label: 'Une sortie', at_session: 20 });

      const res = await getToday(student.id);

      assert.deepStrictEqual(res.data.reward, {
        label: 'Choisir le film du soir',
        sessionsLeft: 7,
      });
    });

    it('ne propose rien en plus tant qu’une séance reste à faire', async () => {
      const student = await createStudent();

      const res = await getToday(student.id);

      assert.strictEqual(res.data.extra, null);
    });

    it('propose une séance en plus quand les séances du jour sont faites', async () => {
      const student = await createStudent();
      await finishSession(student.id, 'M01');
      await finishSession(student.id, 'F01');

      const res = await getToday(student.id);

      assert.strictEqual(res.data.sessions.length, 2);
      assert.strictEqual(res.data.extra.status, 'todo');
      assert.ok(!['M01', 'F01'].includes(res.data.extra.chapter.code));
    });

    it('propose encore après la troisième séance : il n’y a pas de limite', async () => {
      const student = await createStudent();
      await finishSession(student.id, 'M01');
      await finishSession(student.id, 'F01');
      await finishSession(student.id, 'H01');

      const res = await getToday(student.id);

      assert.strictEqual(res.data.sessions.length, 3);
      assert.ok(!['M01', 'F01', 'H01'].includes(res.data.extra.chapter.code));
    });

    it('ne propose pas de séance en plus pendant une séance en cours', async () => {
      const student = await createStudent();
      await finishSession(student.id, 'M01');
      await StudySession.create({
        student_id: student.id,
        track: TRACK,
        chapter: 'F01',
        worksheet: 1,
        kind: 'new',
        origin: 'suggested',
        step: 'lesson',
        started_at: new Date(),
      });

      const res = await getToday(student.id);

      assert.strictEqual(res.data.extra, null);
    });

    it('ne propose pas en plus un chapitre mis de côté', async () => {
      const student = await createStudent();
      await finishSession(student.id, 'M01');
      await finishSession(student.id, 'F01');
      // H01 serait le prochain : mis de côté, il porte une échéance à un mois
      await ChapterProgress.create({
        student_id: student.id,
        track: TRACK,
        chapter: 'H01',
        stars: 0,
        next_kind: 'retry',
        due_on: new Date(`${addDays(parisTodayYmd(), 30)}T00:00:00`),
        set_aside_at: new Date(),
        set_aside_after: 99,
      });

      const res = await getToday(student.id);

      assert.ok(res.data.extra, 'une séance reste proposée');
      assert.notStrictEqual(res.data.extra.chapter.code, 'H01');
    });

    it('répond 401 sans session', async () => {
      const res = await agent.get('/api/today');

      assert.strictEqual(res.statusCode, 401);
    });

    it('répond 403 à un parent', async () => {
      const parent = await User.create({ role: 'follower', email: 'parent@example.com' });

      const res = await getToday(parent.id);

      assert.strictEqual(res.statusCode, 403);
    });
  });
});

describe('api/today/subjects', function () {
  it('propose le premier chapitre de chaque matière à un élève qui débute', async () => {
    const student = await createStudent();

    const res = await agent.get('/api/today/subjects', { session: { userId: student.id } });

    assert.strictEqual(res.statusCode, 200);
    const maths = res.data.subjects.find((s: { code: string }) => s.code === 'maths');
    assert.strictEqual(maths.started, 0);
    assert.strictEqual(maths.proposedToday, true);
    assert.strictEqual(maths.proposal.chapter.code, 'M01');
    assert.strictEqual(maths.proposal.kind, 'new');
    assert.ok(maths.others.every((c: { code: string }) => c.code !== 'M01'));
    const francais = res.data.subjects.find((s: { code: string }) => s.code === 'francais');
    assert.strictEqual(francais.proposedToday, false);
    assert.strictEqual(francais.proposal.chapter.code, 'F01');
  });

  it('propose d’abord ce qui revient dans la matière, puis le chapitre suivant', async () => {
    const student = await createStudent();
    await ChapterProgress.create({
      student_id: student.id,
      track: TRACK,
      chapter: 'F01',
      stars: 1,
      next_kind: 'worksheet2',
      due_on: parisToday(),
    });

    const res = await agent.get('/api/today/subjects', { session: { userId: student.id } });

    const francais = res.data.subjects.find((s: { code: string }) => s.code === 'francais');
    assert.strictEqual(francais.started, 1);
    assert.strictEqual(francais.proposal.chapter.code, 'F01');
    assert.strictEqual(francais.proposal.kind, 'worksheet2');
  });

  it('propose le chapitre suivant quand l’étape du chapitre en cours n’est pas encore due', async () => {
    const student = await createStudent();
    await ChapterProgress.create({
      student_id: student.id,
      track: TRACK,
      chapter: 'M01',
      stars: 2,
      next_kind: 'review',
      due_on: new Date(`${addDays(parisTodayYmd(), 7)}T00:00:00`),
    });

    const res = await agent.get('/api/today/subjects', { session: { userId: student.id } });

    const maths = res.data.subjects.find((s: { code: string }) => s.code === 'maths');
    assert.strictEqual(maths.proposal.chapter.code, 'M02');
    assert.strictEqual(maths.proposal.kind, 'new');
    assert.ok(maths.others.some((c: { code: string }) => c.code === 'M01'));
  });

  it('propose l’étape à venir quand tous les chapitres de la matière sont commencés', async () => {
    const student = await createStudent();
    const res0 = await agent.get('/api/today/subjects', { session: { userId: student.id } });
    const emc = res0.data.subjects.find((s: { code: string }) => s.code === 'emc');
    const codes: string[] = [emc.proposal.chapter, ...emc.others].map(
      (c: { code: string }) => c.code,
    );
    for (const [i, code] of codes.entries()) {
      await ChapterProgress.create({
        student_id: student.id,
        track: TRACK,
        chapter: code,
        stars: 2,
        next_kind: 'review',
        due_on: new Date(`${addDays(parisTodayYmd(), 7 - (i === 1 ? 3 : 0))}T00:00:00`),
      });
    }

    const res = await agent.get('/api/today/subjects', { session: { userId: student.id } });

    const started = res.data.subjects.find((s: { code: string }) => s.code === 'emc');
    assert.strictEqual(started.proposal.chapter.code, codes[1]);
    assert.strictEqual(started.proposal.kind, 'review');
  });

  it('ne propose rien dans une matière où tout est acquis', async () => {
    const student = await createStudent();
    const res0 = await agent.get('/api/today/subjects', { session: { userId: student.id } });
    const emc = res0.data.subjects.find((s: { code: string }) => s.code === 'emc');
    for (const c of [emc.proposal.chapter, ...emc.others]) {
      await ChapterProgress.create({
        student_id: student.id,
        track: TRACK,
        chapter: c.code,
        stars: 3,
        next_kind: null,
      });
    }

    const res = await agent.get('/api/today/subjects', { session: { userId: student.id } });

    const done = res.data.subjects.find((s: { code: string }) => s.code === 'emc');
    assert.strictEqual(done.proposal, null);
  });

  it('répond 401 sans session et 403 à un parent', async () => {
    const parent = await User.create({ role: 'follower', email: 'parent@example.com' });

    assert.strictEqual((await agent.get('/api/today/subjects')).statusCode, 401);
    const res = await agent.get('/api/today/subjects', { session: { userId: parent.id } });
    assert.strictEqual(res.statusCode, 403);
  });
});
