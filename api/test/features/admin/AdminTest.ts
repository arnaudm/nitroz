import { dev } from '@igojs/server';
import assert from 'assert';

import Answer from '../../../app/models/Answer';
import Attempt from '../../../app/models/Attempt';
import Confusion from '../../../app/models/Confusion';
import Follower from '../../../app/models/Follower';
import StudySession from '../../../app/models/StudySession';
import User from '../../../app/models/User';
import { parisToday } from '../../../app/shared/dates';

dev.test();

const agent = dev.agent;
const TRACK = '3eme-2026-2027';
const DAY = 24 * 60 * 60 * 1000;

const createStudent = (email: string, values: Record<string, unknown> = {}) =>
  User.create({
    role: 'student',
    email,
    first_name: 'Léo',
    track: TRACK,
    onboarded_at: new Date(),
    ...values,
  });

// une séance terminée sur M01, son essai et ses réponses
const finishedSession = async (
  studentId: number,
  attempts: { passed: boolean; answers?: [string, boolean | null, string?][] }[],
) => {
  const session = await StudySession.create({
    student_id: studentId,
    track: TRACK,
    chapter: 'M01',
    worksheet: 1,
    kind: 'new',
    origin: 'suggested',
    step: 'summary',
    finished_at: new Date(),
    day: parisToday(),
  });
  for (const [i, a] of attempts.entries()) {
    const attempt = await Attempt.create({
      study_session_id: session.id,
      number: i + 1,
      score: a.passed ? 90 : 40,
      passed: a.passed,
      submitted_at: new Date(),
    });
    for (const [ref, correct, value] of a.answers ?? []) {
      await Answer.create({
        attempt_id: attempt.id,
        question_ref: ref,
        question_label: 'a) 5+3×4=',
        value: value ?? '1',
        correct,
        graded_by: correct === null ? null : 'rule',
      });
    }
  }
  return session;
};

describe('api/admin', function () {
  let admin: Awaited<ReturnType<typeof User.create>>;
  const before = process.env.ADMIN_EMAILS;

  beforeEach(async () => {
    process.env.ADMIN_EMAILS = 'editeur@example.com, autre@example.com';
    admin = await User.create({ role: 'follower', email: 'editeur@example.com' });
  });

  after(() => {
    process.env.ADMIN_EMAILS = before;
  });

  describe('GET /api/admin/dashboard', function () {
    it('n’existe pas sans session, ni pour un compte qui n’est pas administrateur (404)', async () => {
      const student = await createStudent('leo@example.com');

      const anonymous = await agent.get('/api/admin/dashboard');
      const other = await agent.get('/api/admin/dashboard', { session: { userId: student.id } });

      assert.strictEqual(anonymous.statusCode, 404);
      assert.strictEqual(other.statusCode, 404);
    });

    it('n’existe plus pour une adresse retirée de ADMIN_EMAILS', async () => {
      process.env.ADMIN_EMAILS = 'autre@example.com';

      const res = await agent.get('/api/admin/dashboard', { session: { userId: admin.id } });

      assert.strictEqual(res.statusCode, 404);
    });

    it('compte les inscriptions, l’activité et la réussite, sans les comptes de test', async () => {
      const leo = await createStudent('leo@example.com', { parent_consent_at: new Date() });
      // inscrite il y a 10 jours, sans séance, avertie pour inactivité
      await createStudent('ines@example.com', {
        created_at: new Date(Date.now() - 10 * DAY),
        deletion_warned_at: new Date(),
      });
      // l'élève que suit l'éditeur : un compte de test
      const test = await createStudent('test@example.com');
      await Follower.create({
        student_id: test.id,
        user_id: admin.id,
        email: admin.email,
        status: 'accepted',
      });
      const aunt = await User.create({ role: 'follower', email: 'tante@example.com' });
      await Follower.create({
        student_id: leo.id,
        user_id: aunt.id,
        email: aunt.email,
        status: 'accepted',
        consent: false,
      });
      await finishedSession(leo.id, [{ passed: true }]);
      await finishedSession(test.id, [{ passed: false }, { passed: false }, { passed: false }]);
      await finishedSession(leo.id, [{ passed: false }, { passed: false }, { passed: false }]);

      const res = await agent.get('/api/admin/dashboard', { session: { userId: admin.id } });

      assert.strictEqual(res.statusCode, 200);
      const { signups, activity, success } = res.data;
      assert.strictEqual(signups.total, 2);
      assert.deepStrictEqual(signups.classes, [{ label: '3ème', count: 2 }]);
      assert.strictEqual(signups.consent, 1);
      assert.strictEqual(signups.adults, 1);
      assert.strictEqual(signups.invitedAdults, 1);
      assert.strictEqual(signups.weeks.at(-1).count >= 1, true);
      assert.strictEqual(activity.active7, 1);
      assert.strictEqual(activity.days.length, 30);
      assert.strictEqual(activity.days.at(-1).count, 2);
      assert.strictEqual(activity.neverStarted, 1);
      assert.strictEqual(activity.deletionWarned, 1);
      assert.strictEqual(success.firstTryRate, 50);
      assert.deepStrictEqual(success.blocked, [
        { chapter: 'M01 · Calculs de base : priorités, relatifs, fractions', students: 1 },
      ]);
    });

    it('signale les questions souvent à revoir, les encadrés pas compris et les rédactions hors note', async () => {
      const leo = await createStudent('leo@example.com');
      const answers: [string, boolean | null, string?][] = Array.from({ length: 10 }, (_, i) => [
        'M01-f1-ex1-a',
        i >= 8,
      ]);
      for (const answer of answers) {
        await finishedSession(leo.id, [{ passed: true, answers: [answer] }]);
      }
      await finishedSession(leo.id, [
        { passed: true, answers: [['M01-f1-ex4-a', null, 'mon calcul']] },
      ]);
      await Confusion.create({
        student_id: leo.id,
        track: TRACK,
        chapter: 'M01',
        box_ref: 'b1',
        box_label: 'Dans quel ordre calculer ?',
        level: 2,
      });

      const res = await agent.get('/api/admin/dashboard', { session: { userId: admin.id } });

      const { content } = res.data;
      assert.deepStrictEqual(content.questions, [
        { place: 'M01 · feuille 1 · ex. 1 a', label: 'a) 5+3×4=', answers: 10, rate: 80 },
      ]);
      assert.deepStrictEqual(content.confusions, [
        {
          chapter: 'M01 · Calculs de base : priorités, relatifs, fractions',
          label: 'Dans quel ordre calculer ?',
          count: 1,
        },
      ]);
      assert.strictEqual(content.aiUngraded, 1);
      // aucun nom, aucune adresse
      assert.doesNotMatch(JSON.stringify(res.data), /Léo|@example/);
    });
  });

  describe('GET /api/accounts/me', function () {
    it('dit à l’éditeur qu’il administre le site, et à personne d’autre', async () => {
      const student = await createStudent('leo@example.com');

      const mine = await agent.get('/api/accounts/me', { session: { userId: admin.id } });
      const theirs = await agent.get('/api/accounts/me', { session: { userId: student.id } });

      assert.strictEqual(mine.data.admin, true);
      assert.strictEqual(theirs.data.admin, false);
    });
  });
});
