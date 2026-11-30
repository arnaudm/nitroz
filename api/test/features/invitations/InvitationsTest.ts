import { dev } from '@igojs/server';
import assert from 'assert';

import Follower from '../../../app/models/Follower';
import User from '../../../app/models/User';
import { sendConsentReminders } from '../../../app/features/invitations/invitations.service';
import { outbox } from '../../../app/shared/mail';

dev.test();

const agent = dev.agent;
const DAY = 24 * 60 * 60 * 1000;

// L'inscription telle que le site la fait : le parent est prévenu par un lien
const signUp = async () => {
  await agent.post('/api/accounts/signup', {
    body: {
      firstName: 'Léo',
      email: 'leo@example.com',
      parentEmail: 'parent@example.com',
      track: '3eme-2026-2027',
      dataNoticeRead: true,
    },
  });
  const student = (await User.where({ email: 'leo@example.com' }).first())!;
  await student.update({ avatar: 'fox' });
  return { student, token: lastNoticeToken() };
};

const lastNoticeToken = () => {
  const link = String(outbox.filter((m) => m.template === 'parent-notice').at(-1)?.data.link);
  return link.slice(link.lastIndexOf('/') + 1);
};

describe('api/invitations', function () {
  beforeEach(() => {
    outbox.length = 0;
  });

  describe('GET /api/invitations/:token', function () {
    it('dit qui s’est inscrit, sans son adresse', async () => {
      const { token } = await signUp();

      const res = await agent.get(`/api/invitations/${token}`);

      assert.strictEqual(res.statusCode, 200);
      assert.deepStrictEqual(res.data, {
        student: { firstName: 'Léo', avatar: 'fox', programme: '3ème' },
        access: 'full',
        consent: true,
        byStudent: true,
      });
    });

    it('ne connaît pas un jeton inventé', async () => {
      const res = await agent.get('/api/invitations/inconnu');

      assert.strictEqual(res.statusCode, 404);
    });

    it('dit quand le lien a expiré', async () => {
      const { token } = await signUp();
      await Follower.update({ expires_at: new Date(Date.now() - 1000) });

      const res = await agent.get(`/api/invitations/${token}`);

      assert.strictEqual(res.statusCode, 410);
      assert.strictEqual(res.data.type, '/problems/invitation-expired');
    });
  });

  describe('POST /api/invitations/:token/accept', function () {
    it('enregistre l’accord, crée le compte parent et le connecte', async () => {
      const { student, token } = await signUp();

      const res = await agent.post(`/api/invitations/${token}/accept`);

      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.data.role, 'follower');
      assert.strictEqual(res.data.email, 'parent@example.com');
      const parent = await User.where({ email: 'parent@example.com' }).first();
      assert.strictEqual(parent?.role, 'follower');
      const follower = await Follower.first();
      assert.strictEqual(follower?.status, 'accepted');
      assert.strictEqual(follower?.user_id, parent?.id);
      assert.ok((await User.find(student.id))?.parent_consent_at);
    });

    it('garde le compte d’un adulte qui suit déjà un autre élève', async () => {
      const parent = await User.create({ role: 'follower', email: 'parent@example.com' });
      const { token } = await signUp();

      const res = await agent.post(`/api/invitations/${token}/accept`);

      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.data.id, parent.id);
      assert.strictEqual(await User.where({ role: 'follower' }).count(), 1);
    });

    it('ne sert qu’une fois', async () => {
      const { token } = await signUp();
      await agent.post(`/api/invitations/${token}/accept`);

      const res = await agent.post(`/api/invitations/${token}/accept`);

      assert.strictEqual(res.statusCode, 410);
      assert.strictEqual(res.data.type, '/problems/invitation-used');
    });

    it('refuse l’adresse d’un compte élève', async () => {
      const { token } = await signUp();
      await User.create({ role: 'student', email: 'autre@example.com' });
      await Follower.update({ email: 'autre@example.com' });

      const res = await agent.post(`/api/invitations/${token}/accept`);

      assert.strictEqual(res.statusCode, 409);
    });

    it('ne connaît pas un jeton inventé', async () => {
      const res = await agent.post('/api/invitations/inconnu/accept');

      assert.strictEqual(res.statusCode, 404);
    });
  });

  describe('POST /api/invitations/:token/refuse', function () {
    it('supprime le compte de l’élève et tout ce qu’il contient', async () => {
      const { token } = await signUp();

      const res = await agent.post(`/api/invitations/${token}/refuse`);

      assert.strictEqual(res.statusCode, 204);
      assert.strictEqual(await User.count(), 0);
      assert.strictEqual(await Follower.count(), 0);
    });

    it('n’est possible que pour le parent prévenu à l’inscription', async () => {
      const { student } = await signUp();
      await Follower.create({
        student_id: student.id,
        email: 'mamie@example.com',
        access: 'encouragement',
        token_hash: 'a'.repeat(64),
        expires_at: new Date(Date.now() + DAY),
      });
      const { sha256 } = await import('../../../app/shared/tokens');
      const token = 'jeton-de-mamie';
      await Follower.where({ email: 'mamie@example.com' }).update({ token_hash: sha256(token) });

      const res = await agent.post(`/api/invitations/${token}/refuse`);

      assert.strictEqual(res.statusCode, 403);
      assert.ok(await User.find(student.id));
    });

    it('ne connaît pas un jeton inventé', async () => {
      const res = await agent.post('/api/invitations/inconnu/refuse');

      assert.strictEqual(res.statusCode, 404);
    });
  });

  describe('relances du parent', function () {
    it('relance au bout de 3 jours puis de 10, avec un nouveau lien', async () => {
      const { token } = await signUp();
      const signedUp = (await Follower.first())!.created_at.getTime();
      outbox.length = 0;

      assert.strictEqual(await sendConsentReminders(new Date(signedUp + 2 * DAY)), 0);
      assert.strictEqual(await sendConsentReminders(new Date(signedUp + 3 * DAY + 1000)), 1);
      // pas deux fois la même relance
      assert.strictEqual(await sendConsentReminders(new Date(signedUp + 4 * DAY)), 0);
      assert.strictEqual(await sendConsentReminders(new Date(signedUp + 10 * DAY + 1000)), 1);
      assert.strictEqual(await sendConsentReminders(new Date(signedUp + 30 * DAY)), 0);

      assert.strictEqual(outbox.length, 2);
      assert.strictEqual(outbox[0].to, 'parent@example.com');
      assert.strictEqual(outbox[0].data.reminder, true);
      const fresh = lastNoticeToken();
      assert.notStrictEqual(fresh, token);
      const res = await agent.get(`/api/invitations/${fresh}`);
      assert.strictEqual(res.statusCode, 200);
    });

    it('ne relance pas un parent qui a répondu', async () => {
      const { token } = await signUp();
      await agent.post(`/api/invitations/${token}/accept`);
      outbox.length = 0;

      assert.strictEqual(await sendConsentReminders(new Date(Date.now() + 4 * DAY)), 0);
    });
  });
});
