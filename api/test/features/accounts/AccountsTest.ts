import { dev } from '@igojs/server';
import assert from 'assert';

import Follower from '../../../app/models/Follower';
import StudySchedule from '../../../app/models/StudySchedule';
import LoginLink from '../../../app/models/LoginLink';
import User from '../../../app/models/User';
import { outbox } from '../../../app/shared/mail';

dev.test();

const agent = dev.agent;

const signUp = (values = {}) =>
  agent.post('/api/accounts/signup', {
    body: {
      firstName: 'Léo',
      email: 'Leo@Example.com ',
      parentEmail: 'parent@example.com',
      track: '3eme-2026-2027',
      dataNoticeRead: true,
      ...values,
    },
  });

// Le jeton et le code du dernier lien envoyé, lus dans le mail
const lastLoginMail = () => {
  const mail = outbox.filter((m) => m.template === 'login-link').at(-1);
  assert.ok(mail, 'aucun lien envoyé');
  const link = String(mail.data.link);
  return {
    to: mail.to,
    token: link.slice(link.lastIndexOf('/') + 1),
    code: String(mail.data.code),
  };
};

const createStudent = () =>
  User.create({ role: 'student', email: 'leo@example.com', first_name: 'Léo' });

const errorPaths = (res: { data: { errors?: { path: string }[] } }) =>
  (res.data.errors || []).map((e) => e.path);

describe('api/accounts', function () {
  beforeEach(() => {
    outbox.length = 0;
  });

  describe('POST /api/accounts/signup', function () {
    it('crée le compte élève, prévient le parent et envoie un lien de connexion', async () => {
      const res = await signUp();

      assert.strictEqual(res.statusCode, 204);
      const student = await User.where({ email: 'leo@example.com' }).first();
      assert.ok(student);
      assert.strictEqual(student.role, 'student');
      assert.strictEqual(student.first_name, 'Léo');
      assert.strictEqual(student.track, '3eme-2026-2027');
      assert.strictEqual(student.parent_consent_at, null);

      const follower = await Follower.where({ student_id: student.id }).first();
      assert.strictEqual(follower?.email, 'parent@example.com');
      assert.strictEqual(follower?.invited_as, 'parent');
      assert.strictEqual(follower?.consent, true);
      assert.strictEqual(follower?.status, 'invited');

      assert.deepStrictEqual(
        outbox.map((m) => [m.template, m.to]),
        [
          ['parent-notice', 'parent@example.com'],
          ['login-link', 'leo@example.com'],
        ],
      );
    });

    it('ne stocke ni le jeton ni le code en clair', async () => {
      await signUp();

      const { token, code } = lastLoginMail();
      const link = await LoginLink.first();
      assert.ok(link);
      assert.notStrictEqual(link.token_hash, token);
      assert.notStrictEqual(link.code_hash, code);
      assert.match(code, /^\d{6}$/);
    });

    it('renvoie seulement un lien à un élève déjà inscrit', async () => {
      await signUp();
      outbox.length = 0;

      const res = await signUp();

      assert.strictEqual(res.statusCode, 204);
      assert.strictEqual(await User.count(), 1);
      assert.deepStrictEqual(
        outbox.map((m) => m.template),
        ['login-link'],
      );
    });

    it('refuse un formulaire incomplet, champ par champ', async () => {
      const res = await signUp({ firstName: ' ', email: 'leo@', dataNoticeRead: false });

      assert.strictEqual(res.statusCode, 400);
      assert.deepStrictEqual(errorPaths(res).toSorted(), ['dataNoticeRead', 'email', 'firstName']);
    });

    it('refuse la même adresse pour l’élève et le parent', async () => {
      const res = await signUp({ parentEmail: 'leo@example.com' });

      assert.strictEqual(res.statusCode, 400);
      assert.deepStrictEqual(errorPaths(res), ['parentEmail']);
    });

    it('refuse un programme qui n’est pas ouvert', async () => {
      const res = await signUp({ track: '3eme-2099-2100' });

      assert.strictEqual(res.statusCode, 400);
      assert.strictEqual(res.data.type, '/problems/track-closed');
    });

    it('refuse l’adresse d’un compte parent pour un élève : une personne, un rôle', async () => {
      await User.create({ role: 'parent', email: 'leo@example.com' });

      const res = await signUp();

      assert.strictEqual(res.statusCode, 409);
      assert.strictEqual(res.data.type, '/problems/role-conflict');
      assert.deepStrictEqual(errorPaths(res), ['email']);
      assert.strictEqual(outbox.length, 0);
    });

    it('refuse l’adresse d’un compte élève pour le parent', async () => {
      await User.create({ role: 'student', email: 'parent@example.com', first_name: 'Inès' });

      const res = await signUp();

      assert.strictEqual(res.statusCode, 409);
      assert.deepStrictEqual(errorPaths(res), ['parentEmail']);
    });
  });

  describe('POST /api/accounts/login-links', function () {
    it('envoie un nouveau lien à un compte existant', async () => {
      await signUp();
      outbox.length = 0;

      const res = await agent.post('/api/accounts/login-links', {
        body: { email: 'leo@example.com' },
      });

      assert.strictEqual(res.statusCode, 204);
      assert.strictEqual(lastLoginMail().to, 'leo@example.com');
    });

    it('répond pareil pour une adresse inconnue, sans rien envoyer', async () => {
      const res = await agent.post('/api/accounts/login-links', {
        body: { email: 'personne@example.com' },
      });

      assert.strictEqual(res.statusCode, 204);
      assert.strictEqual(outbox.length, 0);
    });

    it('refuse une adresse invalide', async () => {
      const res = await agent.post('/api/accounts/login-links', { body: { email: 'non' } });

      assert.strictEqual(res.statusCode, 400);
    });
  });

  describe('POST /api/accounts/login/token', function () {
    it('connecte avec le lien du mail, une seule fois', async () => {
      await signUp();
      const { token } = lastLoginMail();

      const res = await agent.post('/api/accounts/login/token', { body: { token } });

      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.data.role, 'student');
      assert.strictEqual(res.data.firstName, 'Léo');
      assert.strictEqual(res.data.onboarded, false);
      const student = await User.where({ email: 'leo@example.com' }).first();
      assert.ok(student?.last_login_at);

      const again = await agent.post('/api/accounts/login/token', { body: { token } });
      assert.strictEqual(again.statusCode, 410);
      assert.strictEqual(again.data.type, '/problems/login-link-used');
    });

    it('refuse un lien expiré', async () => {
      await signUp();
      const { token } = lastLoginMail();
      await LoginLink.update({ expires_at: new Date(Date.now() - 1000) });

      const res = await agent.post('/api/accounts/login/token', { body: { token } });

      assert.strictEqual(res.statusCode, 410);
      assert.strictEqual(res.data.type, '/problems/login-link-expired');
    });

    it('ne connaît pas un jeton inventé', async () => {
      const res = await agent.post('/api/accounts/login/token', { body: { token: 'inconnu' } });

      assert.strictEqual(res.statusCode, 404);
    });

    it('refuse un corps sans jeton', async () => {
      const res = await agent.post('/api/accounts/login/token', { body: {} });

      assert.strictEqual(res.statusCode, 400);
    });
  });

  describe('POST /api/accounts/login/code', function () {
    it('connecte avec le code du mail', async () => {
      await signUp();
      const { code } = lastLoginMail();

      const res = await agent.post('/api/accounts/login/code', {
        body: { email: 'leo@example.com', code },
      });

      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.data.firstName, 'Léo');
    });

    it('invalide le lien au bout de 5 codes faux', async () => {
      await signUp();
      const { code, token } = lastLoginMail();
      const wrong = code === '000000' ? '111111' : '000000';

      for (let i = 1; i <= 4; i++) {
        const res = await agent.post('/api/accounts/login/code', {
          body: { email: 'leo@example.com', code: wrong },
        });
        assert.strictEqual(res.statusCode, 400);
        assert.strictEqual(res.data.type, '/problems/login-code-wrong');
      }
      const fifth = await agent.post('/api/accounts/login/code', {
        body: { email: 'leo@example.com', code: wrong },
      });
      assert.strictEqual(fifth.statusCode, 410);

      const right = await agent.post('/api/accounts/login/code', {
        body: { email: 'leo@example.com', code },
      });
      assert.strictEqual(right.statusCode, 410);
      const byLink = await agent.post('/api/accounts/login/token', { body: { token } });
      assert.strictEqual(byLink.statusCode, 410);
    });

    it('ne vaut que pour le dernier lien envoyé', async () => {
      await signUp();
      const first = lastLoginMail();
      await agent.post('/api/accounts/login-links', { body: { email: 'leo@example.com' } });
      const second = lastLoginMail();

      if (first.code !== second.code) {
        const res = await agent.post('/api/accounts/login/code', {
          body: { email: 'leo@example.com', code: first.code },
        });
        assert.strictEqual(res.statusCode, 400);
      }
      const res = await agent.post('/api/accounts/login/code', {
        body: { email: 'leo@example.com', code: second.code },
      });
      assert.strictEqual(res.statusCode, 200);
    });

    it('répond « mauvais code » pour une adresse inconnue', async () => {
      const res = await agent.post('/api/accounts/login/code', {
        body: { email: 'personne@example.com', code: '123456' },
      });

      assert.strictEqual(res.statusCode, 400);
      assert.strictEqual(res.data.type, '/problems/login-code-wrong');
    });

    it('refuse un code qui n’a pas 6 chiffres', async () => {
      const res = await agent.post('/api/accounts/login/code', {
        body: { email: 'leo@example.com', code: '12a' },
      });

      assert.strictEqual(res.statusCode, 400);
      assert.deepStrictEqual(errorPaths(res), ['code']);
    });
  });

  describe('POST /api/accounts/onboarding', function () {
    it('enregistre l’avatar et les jours de révision, à partir d’aujourd’hui', async () => {
      const student = await createStudent();

      const res = await agent.post('/api/accounts/onboarding', {
        session: { userId: student.id },
        body: { avatar: 'fox', days: ['fri', 'mon', 'wed', 'mon'] },
      });

      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.data.avatar, 'fox');
      assert.strictEqual(res.data.onboarded, true);
      const schedules = await StudySchedule.where({ student_id: student.id }).list();
      assert.strictEqual(schedules.length, 1);
      assert.deepStrictEqual(schedules[0].days, ['mon', 'wed', 'fri']);
    });

    it('remplace les jours du jour même au lieu d’en empiler', async () => {
      const student = await createStudent();
      const send = (days: string[]) =>
        agent.post('/api/accounts/onboarding', {
          session: { userId: student.id },
          body: { avatar: 'cat', days },
        });

      await send(['mon']);
      await send(['tue', 'thu']);

      const schedules = await StudySchedule.where({ student_id: student.id }).list();
      assert.strictEqual(schedules.length, 1);
      assert.deepStrictEqual(schedules[0].days, ['tue', 'thu']);
    });

    it('refuse un avatar inconnu et une semaine sans jour', async () => {
      const student = await createStudent();

      const res = await agent.post('/api/accounts/onboarding', {
        session: { userId: student.id },
        body: { avatar: 'licorne', days: [] },
      });

      assert.strictEqual(res.statusCode, 400);
      assert.deepStrictEqual(errorPaths(res).toSorted(), ['avatar', 'days']);
    });

    it('répond 401 sans session', async () => {
      const res = await agent.post('/api/accounts/onboarding', {
        body: { avatar: 'fox', days: ['mon'] },
      });

      assert.strictEqual(res.statusCode, 401);
    });

    it('répond 403 à un parent', async () => {
      const parent = await User.create({ role: 'parent', email: 'parent@example.com' });

      const res = await agent.post('/api/accounts/onboarding', {
        session: { userId: parent.id },
        body: { avatar: 'fox', days: ['mon'] },
      });

      assert.strictEqual(res.statusCode, 403);
      assert.strictEqual(res.data.type, '/problems/students-only');
    });
  });

  describe('GET /api/accounts/me', function () {
    it('renvoie le compte connecté', async () => {
      const student = await User.create({
        role: 'student',
        email: 'leo@example.com',
        first_name: 'Léo',
      });

      const res = await agent.get('/api/accounts/me', { session: { userId: student.id } });

      assert.strictEqual(res.statusCode, 200);
      assert.deepStrictEqual(res.data, {
        id: student.id,
        role: 'student',
        firstName: 'Léo',
        avatar: null,
        onboarded: false,
      });
    });

    it('répond 401 sans session', async () => {
      const res = await agent.get('/api/accounts/me');

      assert.strictEqual(res.statusCode, 401);
    });

    it('répond 401 quand le compte a été supprimé', async () => {
      const res = await agent.get('/api/accounts/me', { session: { userId: 999999 } });

      assert.strictEqual(res.statusCode, 401);
    });
  });
});
