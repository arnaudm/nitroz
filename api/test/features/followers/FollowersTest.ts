import { dev } from '@igojs/server';
import assert from 'assert';

import Follower from '../../../app/models/Follower';
import type { Access } from '../../../app/models/Follower';
import User from '../../../app/models/User';
import { outbox } from '../../../app/shared/mail';

dev.test();

const agent = dev.agent;

const createStudent = (email = 'leo@example.com') =>
  User.create({ role: 'student', email, first_name: 'Léo', track: '3eme-2026-2027' });

const followAs = async (studentId: number, access: Access, email = `${access}@example.com`) => {
  const adult = await User.create({ role: 'follower', email });
  const link = await Follower.create({
    student_id: studentId,
    user_id: adult.id,
    email,
    access,
    status: 'accepted',
  });
  return { adult, link };
};

const lastInvitationToken = () => {
  const link = String(outbox.filter((m) => m.template === 'invitation').at(-1)?.data.link);
  return link.slice(link.lastIndexOf('/') + 1);
};

describe('api/followers', function () {
  beforeEach(() => {
    outbox.length = 0;
  });

  describe('GET /api/followers', function () {
    it('liste les adultes qui suivent l’élève, sans les retirés', async () => {
      const student = await createStudent();
      await Follower.create({
        student_id: student.id,
        email: 'parent@example.com',
        access: 'full',
        consent: true,
        expires_at: new Date(Date.now() + 1000 * 60),
      });
      await Follower.create({
        student_id: student.id,
        email: 'parti@example.com',
        access: 'encouragement',
        status: 'removed',
      });

      const res = await agent.get('/api/followers', { session: { userId: student.id } });

      assert.strictEqual(res.statusCode, 200);
      const [leo] = res.data.students;
      assert.deepStrictEqual(
        leo.followers.map((f: { email: string }) => f.email),
        ['parent@example.com'],
      );
      assert.strictEqual(leo.followers[0].consent, true);
      assert.strictEqual(leo.followers[0].status, 'invited');
      assert.strictEqual(leo.followers[0].expired, false);
    });

    it('donne à un adulte en suivi complet la famille de son élève, pas en encouragement', async () => {
      const student = await createStudent();
      const { adult: full } = await followAs(student.id, 'full');
      const { adult: mamie } = await followAs(student.id, 'encouragement');

      const asFull = await agent.get('/api/followers', { session: { userId: full.id } });
      const asMamie = await agent.get('/api/followers', { session: { userId: mamie.id } });

      assert.strictEqual(asFull.data.students[0].followers.length, 2);
      assert.deepStrictEqual(asMamie.data.students, []);
    });

    it('répond 401 sans session', async () => {
      const res = await agent.get('/api/followers');

      assert.strictEqual(res.statusCode, 401);
    });
  });

  describe('POST /api/followers', function () {
    it('l’élève invite un adulte en encouragement ; l’invité accepte et le suit', async () => {
      const student = await createStudent();

      const res = await agent.post('/api/followers', {
        session: { userId: student.id },
        body: { email: ' Mamie@Example.com', access: 'encouragement' },
      });

      assert.strictEqual(res.statusCode, 201);
      assert.strictEqual(res.data.email, 'mamie@example.com');
      assert.strictEqual(res.data.access, 'encouragement');
      const mail = outbox.at(-1);
      assert.strictEqual(mail?.template, 'invitation');
      assert.strictEqual(mail?.data.byStudent, true);

      const token = lastInvitationToken();
      const shown = await agent.get(`/api/invitations/${token}`);
      assert.deepStrictEqual(shown.data, {
        student: { firstName: 'Léo', avatar: null, programme: '3ème' },
        access: 'encouragement',
        consent: false,
        byStudent: true,
      });
      const accepted = await agent.post(`/api/invitations/${token}/accept`);
      assert.strictEqual(accepted.data.role, 'follower');
      const family = await agent.get('/api/family', { session: { userId: accepted.data.id } });
      assert.strictEqual(family.data.students[0].access, 'encouragement');
    });

    it('un adulte en suivi complet invite pour son élève', async () => {
      const student = await createStudent();
      const { adult } = await followAs(student.id, 'full');

      const res = await agent.post('/api/followers', {
        session: { userId: adult.id },
        body: { studentId: student.id, email: 'tonton@example.com', access: 'full' },
      });

      assert.strictEqual(res.statusCode, 201);
      assert.strictEqual(outbox.at(-1)?.data.byStudent, false);
      assert.strictEqual(
        (await Follower.where({ email: 'tonton@example.com' }).first())?.invited_by,
        adult.id,
      );
    });

    it('refuse à un adulte en encouragement', async () => {
      const student = await createStudent();
      const { adult } = await followAs(student.id, 'encouragement');

      const res = await agent.post('/api/followers', {
        session: { userId: adult.id },
        body: { studentId: student.id, email: 'tonton@example.com', access: 'full' },
      });

      assert.strictEqual(res.statusCode, 403);
    });

    it('refuse l’adresse d’un compte élève', async () => {
      const student = await createStudent();
      await createStudent('copain@example.com');

      const res = await agent.post('/api/followers', {
        session: { userId: student.id },
        body: { email: 'copain@example.com', access: 'full' },
      });

      assert.strictEqual(res.statusCode, 409);
      assert.strictEqual(res.data.errors[0].path, 'email');
    });

    it('refuse une personne déjà invitée, mais réinvite une personne retirée', async () => {
      const student = await createStudent();
      const body = { email: 'mamie@example.com', access: 'encouragement' };
      await agent.post('/api/followers', { session: { userId: student.id }, body });

      const twice = await agent.post('/api/followers', { session: { userId: student.id }, body });
      assert.strictEqual(twice.statusCode, 409);

      await Follower.update({ status: 'removed' });
      const again = await agent.post('/api/followers', { session: { userId: student.id }, body });
      assert.strictEqual(again.statusCode, 201);
      assert.strictEqual(await Follower.count(), 1);
    });

    it('n’envoie pas plus de 10 invitations par jour', async () => {
      const student = await createStudent();
      for (let i = 0; i < 10; i++) {
        const res = await agent.post('/api/followers', {
          session: { userId: student.id },
          body: { email: `adulte${i}@example.com`, access: 'encouragement' },
        });
        assert.strictEqual(res.statusCode, 201);
      }

      const res = await agent.post('/api/followers', {
        session: { userId: student.id },
        body: { email: 'un-de-trop@example.com', access: 'encouragement' },
      });

      assert.strictEqual(res.statusCode, 429);
      assert.strictEqual(res.data.errors[0].path, 'email');
      assert.strictEqual(outbox.length, 10);
    });

    it('refuse une adresse mal formée et un niveau inconnu', async () => {
      const student = await createStudent();

      const res = await agent.post('/api/followers', {
        session: { userId: student.id },
        body: { email: 'mamie', access: 'tout' },
      });

      assert.strictEqual(res.statusCode, 400);
    });
  });

  describe('PATCH /api/followers/:id', function () {
    it('change le niveau ; l’adulte le voit dès sa page suivante', async () => {
      const student = await createStudent();
      const { adult, link } = await followAs(student.id, 'full');

      const res = await agent.patch(`/api/followers/${link.id}`, {
        session: { userId: student.id },
        body: { access: 'encouragement' },
      });

      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.data.access, 'encouragement');
      const family = await agent.get('/api/family', { session: { userId: adult.id } });
      assert.strictEqual(family.data.students[0].full, null);
    });

    it('ne change pas le niveau du parent prévenu à l’inscription', async () => {
      const student = await createStudent();
      const { link } = await followAs(student.id, 'full');
      await link.update({ consent: true });

      const res = await agent.patch(`/api/followers/${link.id}`, {
        session: { userId: student.id },
        body: { access: 'encouragement' },
      });

      assert.strictEqual(res.statusCode, 409);
    });

    it('répond 403 à quelqu’un qui ne gère pas cet élève', async () => {
      const student = await createStudent();
      const other = await createStudent('autre@example.com');
      const { link } = await followAs(student.id, 'full');

      const res = await agent.patch(`/api/followers/${link.id}`, {
        session: { userId: other.id },
        body: { access: 'encouragement' },
      });

      assert.strictEqual(res.statusCode, 403);
    });

    it('répond 404 pour une ligne inconnue', async () => {
      const student = await createStudent();

      const res = await agent.patch('/api/followers/999999', {
        session: { userId: student.id },
        body: { access: 'encouragement' },
      });

      assert.strictEqual(res.statusCode, 404);
    });
  });

  describe('DELETE /api/followers/:id', function () {
    it('retire un adulte : il ne voit plus l’élève', async () => {
      const student = await createStudent();
      const { adult, link } = await followAs(student.id, 'encouragement');

      const res = await agent.delete(`/api/followers/${link.id}`, {
        session: { userId: student.id },
      });

      assert.strictEqual(res.statusCode, 204);
      const family = await agent.get('/api/family', { session: { userId: adult.id } });
      assert.deepStrictEqual(family.data.students, []);
    });

    it('ne retire pas le parent prévenu à l’inscription', async () => {
      const student = await createStudent();
      const { link } = await followAs(student.id, 'full');
      await link.update({ consent: true });

      const res = await agent.delete(`/api/followers/${link.id}`, {
        session: { userId: student.id },
      });

      assert.strictEqual(res.statusCode, 409);
    });

    it('répond 401 sans session', async () => {
      const res = await agent.delete('/api/followers/1');

      assert.strictEqual(res.statusCode, 401);
    });
  });

  describe('POST /api/followers/:id/resend', function () {
    it('renvoie une invitation avec un nouveau lien', async () => {
      const student = await createStudent();
      await agent.post('/api/followers', {
        session: { userId: student.id },
        body: { email: 'mamie@example.com', access: 'encouragement' },
      });
      const first = lastInvitationToken();
      const follower = (await Follower.first())!;
      // envoyée il y a deux heures
      await follower.update({
        expires_at: new Date(follower.expires_at!.getTime() - 2 * 3600_000),
      });

      const res = await agent.post(`/api/followers/${follower.id}/resend`, {
        session: { userId: student.id },
      });

      assert.strictEqual(res.statusCode, 204);
      assert.notStrictEqual(lastInvitationToken(), first);
    });

    it('ne renvoie pas une invitation partie il y a moins d’une heure', async () => {
      const student = await createStudent();
      await agent.post('/api/followers', {
        session: { userId: student.id },
        body: { email: 'mamie@example.com', access: 'encouragement' },
      });
      const follower = (await Follower.first())!;

      const res = await agent.post(`/api/followers/${follower.id}/resend`, {
        session: { userId: student.id },
      });

      assert.strictEqual(res.statusCode, 429);
    });

    it('refuse une invitation déjà acceptée', async () => {
      const student = await createStudent();
      const { link } = await followAs(student.id, 'encouragement');

      const res = await agent.post(`/api/followers/${link.id}/resend`, {
        session: { userId: student.id },
      });

      assert.strictEqual(res.statusCode, 409);
    });
  });
});
