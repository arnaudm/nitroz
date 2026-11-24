import { dev } from '@igojs/server';
import assert from 'assert';

import Follower from '../../../app/models/Follower';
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
});
