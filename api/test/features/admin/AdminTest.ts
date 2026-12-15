import { dev } from '@igojs/server';
import assert from 'assert';

import Answer from '../../../app/models/Answer';
import Attempt from '../../../app/models/Attempt';
import Confusion from '../../../app/models/Confusion';
import Follower from '../../../app/models/Follower';
import StudySession from '../../../app/models/StudySession';
import User from '../../../app/models/User';
import { parisToday } from '../../../app/shared/dates';
import { outbox } from '../../../app/shared/mail';
import { sendConsentReminders } from '../../../app/features/invitations/invitations.service';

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
  // une requête de l'éditeur
  const as = () => ({ session: { userId: admin.id } });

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
        email: admin.email!,
        status: 'accepted',
      });
      const aunt = await User.create({ role: 'follower', email: 'tante@example.com' });
      await Follower.create({
        student_id: leo.id,
        user_id: aunt.id,
        email: aunt.email!,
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
      assert.deepStrictEqual(signups.classes, [
        { label: 'CM1', count: 0 },
        { label: '4ème', count: 0 },
        { label: '3ème', count: 2 },
        { label: '2nde', count: 0 },
      ]);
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

  describe('les comptes', function () {
    it('n’existent pas pour qui n’est pas administrateur (404)', async () => {
      const leo = await createStudent('leo@example.com');

      const res = await agent.get('/api/admin/accounts?q=leo', { session: { userId: leo.id } });

      assert.strictEqual(res.statusCode, 404);
    });

    it('se retrouvent par adresse ou par prénom', async () => {
      await createStudent('leo@example.com');
      await createStudent('ines@example.com', { first_name: 'Inès' });

      const byEmail = await agent.get('/api/admin/accounts?q=leo@', as());
      const byName = await agent.get('/api/admin/accounts?q=Inès', as());
      const tooShort = await agent.get('/api/admin/accounts?q=l', as());

      assert.deepStrictEqual(
        byEmail.data.accounts.map((a: { email: string }) => a.email),
        ['leo@example.com'],
      );
      assert.strictEqual(byName.data.accounts[0].programme, '3ème');
      assert.strictEqual(tooShort.statusCode, 400);
    });

    it('montrent la fiche d’un élève, sans ses réponses', async () => {
      const leo = await createStudent('leo@example.com');
      await Follower.create({
        student_id: leo.id,
        email: 'parent@example.com',
        consent: true,
        status: 'invited',
        reminders: 2,
      });
      await finishedSession(leo.id, [{ passed: true, answers: [['M01-f1-ex1-a', true, '17']] }]);

      const res = await agent.get(`/api/admin/accounts/${leo.id}`, as());
      const missing = await agent.get('/api/admin/accounts/999999', as());

      assert.strictEqual(res.statusCode, 200);
      assert.deepStrictEqual(res.data.student.consent, {
        givenAt: null,
        reminders: 2,
        pending: true,
      });
      assert.strictEqual(res.data.student.sessions, 1);
      assert.strictEqual(res.data.student.followers[0].email, 'parent@example.com');
      assert.doesNotMatch(JSON.stringify(res.data), /"17"/);
      assert.strictEqual(missing.statusCode, 404);
    });

    it('refusent de poser une adresse sur un compte rattaché, en disant pourquoi', async () => {
      const parent = await createStudent('parent-lie@example.com', { role: 'follower' });
      const enfant = await createStudent('', { email: null, linked_to: parent.id });

      const res = await agent.post(`/api/admin/accounts/${enfant.id}/email-change`, {
        ...as(),
        body: { email: 'enfant@example.com' },
      });

      assert.strictEqual(res.statusCode, 409);
      assert.strictEqual(res.data.type, '/problems/linked-account');
    });

    it('changent d’adresse après confirmation, en prévenant l’ancienne', async () => {
      const leo = await createStudent('leo@exmaple.com');
      await createStudent('pris@example.com');
      outbox.length = 0;

      const res = await agent.post(`/api/admin/accounts/${leo.id}/email-change`, {
        ...as(),
        body: { email: 'leo@example.com' },
      });
      const taken = await agent.post(`/api/admin/accounts/${leo.id}/email-change`, {
        ...as(),
        body: { email: 'pris@example.com' },
      });
      const own = await agent.post(`/api/admin/accounts/${admin.id}/email-change`, {
        ...as(),
        body: { email: 'neuf@example.com' },
      });

      assert.strictEqual(res.statusCode, 204);
      assert.deepStrictEqual(
        outbox.map((m) => [m.template, m.to]),
        [
          ['email-change', 'leo@example.com'],
          ['email-change-notice', 'leo@exmaple.com'],
        ],
      );
      // l'ancienne adresse reste celle du compte tant que la nouvelle n'a pas confirmé
      assert.strictEqual((await User.find(leo.id))?.email, 'leo@exmaple.com');
      assert.strictEqual(taken.statusCode, 409);
      assert.strictEqual(taken.data.detail, 'Cette adresse est déjà celle d’un autre compte.');
      assert.strictEqual(own.statusCode, 403);
    });

    it('envoient un lien de connexion', async () => {
      const leo = await createStudent('leo@example.com');
      outbox.length = 0;

      const res = await agent.post(`/api/admin/accounts/${leo.id}/login-link`, as());

      assert.strictEqual(res.statusCode, 204);
      assert.deepStrictEqual(
        outbox.map((m) => [m.template, m.to]),
        [['login-link', 'leo@example.com']],
      );
    });

    it('disent qu’aucun lien n’est parti quand le compte a déjà ses 5 liens du jour', async () => {
      const leo = await createStudent('leo@example.com');
      for (let i = 0; i < 5; i++) {
        await agent.post(`/api/admin/accounts/${leo.id}/login-link`, as());
      }
      outbox.length = 0;

      const res = await agent.post(`/api/admin/accounts/${leo.id}/login-link`, as());

      assert.strictEqual(res.statusCode, 429);
      assert.strictEqual(res.data.type, '/problems/login-links-quota');
      assert.deepStrictEqual(outbox, []);
    });

    it('corrigent l’adresse du parent prévenu, avec un lien neuf et les relances à zéro', async () => {
      const leo = await createStudent('leo@example.com');
      const notice = await Follower.create({
        student_id: leo.id,
        email: 'parent@exmaple.com',
        consent: true,
        status: 'invited',
        reminders: 0,
        token_hash: 'a'.repeat(64),
        // inscrit il y a 12 jours : les deux relances seraient dues à l'ancienne adresse
        created_at: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
      });
      outbox.length = 0;

      const res = await agent.put(`/api/admin/accounts/${leo.id}/parent-email`, {
        ...as(),
        body: { email: 'parent@example.com' },
      });

      assert.strictEqual(res.statusCode, 204);
      const fixed = (await Follower.find(notice.id))!;
      assert.strictEqual(fixed.email, 'parent@example.com');
      assert.strictEqual(fixed.reminders, 0);
      assert.notStrictEqual(fixed.token_hash, 'a'.repeat(64));
      assert.deepStrictEqual(
        outbox.map((m) => [m.template, m.to]),
        [['parent-notice', 'parent@example.com']],
      );
      // les relances repartent de zéro : rien dans l'heure, ni le lendemain
      outbox.length = 0;
      await sendConsentReminders();
      await sendConsentReminders(new Date(Date.now() + 24 * 60 * 60 * 1000));
      assert.deepStrictEqual(outbox, []);
      await User.where({ id: leo.id }).update({ parent_consent_at: new Date() });
      const given = await agent.put(`/api/admin/accounts/${leo.id}/parent-email`, {
        ...as(),
        body: { email: 'autre@example.com' },
      });
      assert.strictEqual(given.statusCode, 409);
    });

    it('changent de classe : la séance en cours s’arrête, la progression reste', async () => {
      const leo = await createStudent('leo@example.com');
      const ongoing = await StudySession.create({
        student_id: leo.id,
        track: TRACK,
        chapter: 'M01',
        worksheet: 1,
        kind: 'new',
        origin: 'suggested',
        step: 'lesson',
      });

      const same = await agent.put(`/api/admin/accounts/${leo.id}/track`, {
        ...as(),
        body: { track: TRACK },
      });
      const closed = await agent.put(`/api/admin/accounts/${leo.id}/track`, {
        ...as(),
        body: { track: '4eme-2099-2100' },
      });

      assert.strictEqual(same.statusCode, 409);
      assert.strictEqual(closed.statusCode, 400);
      assert.strictEqual((await StudySession.find(ongoing.id))?.abandoned_at, null);
    });

    it('suppriment un compte quand l’adresse retapée correspond', async () => {
      const leo = await createStudent('leo@example.com');

      const wrong = await agent.delete(`/api/admin/accounts/${leo.id}`, {
        ...as(),
        body: { email: 'leo@exemple.com' },
      });
      const res = await agent.delete(`/api/admin/accounts/${leo.id}`, {
        ...as(),
        body: { email: 'Leo@Example.com' },
      });

      assert.strictEqual(wrong.statusCode, 400);
      assert.strictEqual(res.statusCode, 204);
      assert.strictEqual(await User.find(leo.id), null);
    });
  });

  describe('les signalements', function () {
    it('se listent, les plus récents d’abord, et se marquent traités', async () => {
      const leo = await createStudent('leo@example.com');
      await agent.post('/api/error-reports', {
        session: { userId: leo.id },
        body: { chapter: 'M01', sheet: 'cours', message: 'Une coquille' },
      });

      const open = await agent.get('/api/admin/reports', as());
      const dashboard = await agent.get('/api/admin/dashboard', as());

      assert.strictEqual(open.statusCode, 200);
      const [report] = open.data.reports;
      assert.strictEqual(report.sheet, 'Fiche de cours');
      assert.strictEqual(report.message, 'Une coquille');
      assert.strictEqual(report.accountId, leo.id);
      assert.strictEqual(report.role, 'student');
      assert.strictEqual(dashboard.data.content.openReports, 1);

      const marked = await agent.put(`/api/admin/reports/${report.id}`, {
        ...as(),
        body: { handled: true },
      });
      const after = await agent.get('/api/admin/reports', as());
      const handled = await agent.get('/api/admin/reports?handled=oui', as());

      assert.strictEqual(marked.statusCode, 204);
      assert.deepStrictEqual(after.data.reports, []);
      assert.strictEqual(handled.data.reports[0].handled, true);
    });

    it('n’existent pas pour qui n’est pas administrateur, ni pour un signalement inconnu', async () => {
      const leo = await createStudent('leo@example.com');

      const res = await agent.get('/api/admin/reports', { session: { userId: leo.id } });
      const missing = await agent.put('/api/admin/reports/999999', {
        ...as(),
        body: { handled: true },
      });
      const invalid = await agent.put('/api/admin/reports/1', { ...as(), body: {} });

      assert.strictEqual(res.statusCode, 404);
      assert.strictEqual(missing.statusCode, 404);
      assert.strictEqual(invalid.statusCode, 400);
    });
  });
});
