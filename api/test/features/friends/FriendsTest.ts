import { dev } from '@igojs/server';
import assert from 'assert';

import Follower from '../../../app/models/Follower';
import Friendship from '../../../app/models/Friendship';
import User from '../../../app/models/User';
import type { UserRow } from '../../../app/models/User';
import { outbox } from '../../../app/shared/mail';

dev.test();

const agent = dev.agent;

let n = 0;
const createStudent = (firstName = 'Léo', friend_code: string | null = null) =>
  User.create({
    role: 'student',
    email: `eleve${++n}@example.com`,
    first_name: firstName,
    avatar: 'fox',
    track: '3eme-2026-2027',
    friend_code,
  });

const befriend = (a: number, b: number) =>
  Friendship.create({ student_id: Math.min(a, b), friend_id: Math.max(a, b) });

const as = (userId: number) => ({ session: { userId } });

// S'inscrire depuis le lien d'ami de Léo (K7P3QX)
const signUpFromLink = (email: string) =>
  agent.post('/api/accounts/signup', {
    body: {
      firstName: 'Zoé',
      email,
      parentEmail: 'parent@example.com',
      track: '3eme-2026-2027',
      dataNoticeRead: true,
      friendCode: 'K7P3QX',
    },
  });

// Se connecter par le dernier lien reçu, comme depuis le mail
const loginAs = (user: UserRow) => {
  const mail = outbox.filter((m) => m.to === user.email && m.template === 'login-link').at(-1);
  const link = String(mail?.data.link);
  return agent.post('/api/accounts/login/token', {
    body: { token: link.slice(link.lastIndexOf('/') + 1) },
  });
};

const relation = async (userId: number) =>
  (await agent.get('/api/friend-links/K7P3QX', as(userId))).data.relation;

const addFriend = (userId: number, code: string) =>
  agent.post('/api/friends', { body: { code }, ...as(userId) });

describe('api/friends', function () {
  describe('GET /api/friends', function () {
    it('donne mon code, et mes amis par ordre alphabétique, sans rien de plus', async () => {
      const leo = await createStudent('Léo');
      const zoe = await createStudent('Zoé');
      const malik = await createStudent('Malik');
      await befriend(leo.id, zoe.id);
      await befriend(malik.id, leo.id);

      const res = await agent.get('/api/friends', as(leo.id));

      assert.strictEqual(res.statusCode, 200);
      assert.match(res.data.code, /^[A-HJ-NP-Z2-9]{6}$/);
      assert.deepStrictEqual(
        res.data.friends.map((f: { firstName: string }) => f.firstName),
        ['Malik', 'Zoé'],
      );
      assert.deepStrictEqual(Object.keys(res.data.friends[0]).toSorted(), [
        'avatar',
        'firstName',
        'id',
      ]);
      // le code créé à la première visite est gardé
      assert.strictEqual((await User.find(leo.id))?.friend_code, res.data.code);
      const again = await agent.get('/api/friends', as(leo.id));
      assert.strictEqual(again.data.code, res.data.code);
    });

    it('répond 403 à un adulte', async () => {
      const adult = await User.create({ role: 'follower', email: 'parent@example.com' });

      const res = await agent.get('/api/friends', as(adult.id));

      assert.strictEqual(res.statusCode, 403);
    });

    it('répond 401 sans session', async () => {
      const res = await agent.get('/api/friends');

      assert.strictEqual(res.statusCode, 401);
    });
  });

  describe('POST /api/friends', function () {
    it('rend amis par le code, tapé en minuscules, une seule fois', async () => {
      const leo = await createStudent('Léo', 'K7P3QX');
      const zoe = await createStudent('Zoé', 'ZZZZ22');

      const res = await addFriend(zoe.id, ' k7p3qx ');
      const replay = await addFriend(zoe.id, 'K7P3QX');
      const reverse = await addFriend(leo.id, 'ZZZZ22');

      assert.strictEqual(res.statusCode, 201);
      assert.deepStrictEqual(res.data, {
        friend: { id: res.data.friend.id, firstName: 'Léo', avatar: 'fox' },
        already: false,
      });
      assert.strictEqual(replay.statusCode, 200);
      assert.strictEqual(replay.data.already, true);
      assert.strictEqual(reverse.data.already, true);
      assert.strictEqual(await Friendship.where({}).count(), 1);
    });

    it('refuse son propre code', async () => {
      const leo = await createStudent('Léo', 'K7P3QX');

      const res = await addFriend(leo.id, 'K7P3QX');

      assert.strictEqual(res.statusCode, 400);
      assert.strictEqual(res.data.errors[0].code, 'own-friend-code');
    });

    it('répond 404 pour un code inconnu', async () => {
      const leo = await createStudent();

      const res = await addFriend(leo.id, 'AAAAAA');

      assert.strictEqual(res.statusCode, 404);
      assert.strictEqual(res.data.errors[0].path, 'code');
      assert.strictEqual(res.data.errors[0].code, 'friend-code-unknown');
    });

    it('refuse un code vide', async () => {
      const leo = await createStudent();

      const res = await addFriend(leo.id, '  ');

      assert.strictEqual(res.statusCode, 400);
      assert.strictEqual(res.data.errors[0].path, 'code');
    });

    it('s’arrête à 30 amis, des deux côtés', async () => {
      const leo = await createStudent('Léo', 'LEOLEO');
      const zoe = await createStudent('Zoé', 'ZOEZOE');
      for (let i = 0; i < 30; i++) {
        await befriend(leo.id, (await createStudent(`Ami ${i}`)).id);
      }

      const mine = await addFriend(leo.id, 'ZOEZOE');
      const theirs = await addFriend(zoe.id, 'LEOLEO');

      assert.strictEqual(mine.statusCode, 409);
      assert.strictEqual(
        mine.data.errors[0].message,
        'Tu as déjà 30 amis sur Nitroz, c’est le maximum.',
      );
      assert.strictEqual(theirs.statusCode, 409);
      assert.strictEqual(theirs.data.errors[0].message, 'Léo a déjà 30 amis sur Nitroz.');
    });

    it('bloque une heure après 10 codes faux', async () => {
      const leo = await createStudent();
      await createStudent('Zoé', 'ZOEZOE');
      for (let i = 0; i < 10; i++) {
        assert.strictEqual((await addFriend(leo.id, 'AAAAAA')).statusCode, 404);
      }

      const res = await addFriend(leo.id, 'ZOEZOE');

      assert.strictEqual(res.statusCode, 429);
      assert.strictEqual(res.data.errors[0].message, 'Trop d’essais. Réessaie dans une heure.');
    });

    it('répond 403 à un adulte', async () => {
      await createStudent('Léo', 'K7P3QX');
      const adult = await User.create({ role: 'follower', email: 'parent@example.com' });

      const res = await addFriend(adult.id, 'K7P3QX');

      assert.strictEqual(res.statusCode, 403);
      assert.strictEqual(await Friendship.where({}).count(), 0);
    });

    it('répond 401 sans session', async () => {
      const res = await agent.post('/api/friends', { body: { code: 'K7P3QX' } });

      assert.strictEqual(res.statusCode, 401);
    });
  });

  describe('DELETE /api/friends/:id', function () {
    it('retire l’amitié des deux côtés', async () => {
      const leo = await createStudent('Léo');
      const zoe = await createStudent('Zoé');
      const friendship = await befriend(leo.id, zoe.id);

      const res = await agent.delete(`/api/friends/${friendship.id}`, as(zoe.id));

      assert.strictEqual(res.statusCode, 204);
      const list = await agent.get('/api/friends', as(leo.id));
      assert.deepStrictEqual(list.data.friends, []);
    });

    it('répond 404 pour l’amitié de deux autres élèves', async () => {
      const leo = await createStudent('Léo');
      const zoe = await createStudent('Zoé');
      const malik = await createStudent('Malik');
      const friendship = await befriend(leo.id, zoe.id);

      const res = await agent.delete(`/api/friends/${friendship.id}`, as(malik.id));

      assert.strictEqual(res.statusCode, 404);
      assert.ok(await Friendship.find(friendship.id));
    });

    it('refuse un identifiant qui n’est pas un nombre', async () => {
      const leo = await createStudent();

      const res = await agent.delete('/api/friends/abc', as(leo.id));

      assert.strictEqual(res.statusCode, 400);
    });

    it('répond 403 à un adulte', async () => {
      const leo = await createStudent('Léo');
      const zoe = await createStudent('Zoé');
      const friendship = await befriend(leo.id, zoe.id);
      const adult = await User.create({ role: 'follower', email: 'parent@example.com' });
      await Follower.create({
        student_id: leo.id,
        user_id: adult.id,
        email: adult.email!,
        access: 'full',
        status: 'accepted',
      });

      const res = await agent.delete(`/api/friends/${friendship.id}`, as(adult.id));

      assert.strictEqual(res.statusCode, 403);
    });

    it('répond 401 sans session', async () => {
      const res = await agent.delete('/api/friends/1');

      assert.strictEqual(res.statusCode, 401);
    });
  });

  describe('POST /api/friends/code', function () {
    it('change le code : l’ancien ne marche plus, les amis restent', async () => {
      const leo = await createStudent('Léo', 'K7P3QX');
      const zoe = await createStudent('Zoé');
      await befriend(leo.id, zoe.id);

      const res = await agent.post('/api/friends/code', as(leo.id));

      assert.strictEqual(res.statusCode, 200);
      assert.notStrictEqual(res.data.code, 'K7P3QX');
      assert.strictEqual((await agent.get('/api/friend-links/K7P3QX')).statusCode, 404);
      assert.strictEqual((await agent.get(`/api/friend-links/${res.data.code}`)).statusCode, 200);
      assert.strictEqual((await agent.get('/api/friends', as(leo.id))).data.friends.length, 1);
    });

    it('répond 401 sans session', async () => {
      const res = await agent.post('/api/friends/code');

      assert.strictEqual(res.statusCode, 401);
    });
  });

  describe('GET /api/friend-links/:code', function () {
    it('montre au visiteur le prénom et l’avatar de qui invite, rien d’autre', async () => {
      await createStudent('Léo', 'K7P3QX');

      const res = await agent.get('/api/friend-links/k7p3qx');

      assert.strictEqual(res.statusCode, 200);
      assert.deepStrictEqual(res.data, {
        code: 'K7P3QX',
        firstName: 'Léo',
        avatar: 'fox',
        relation: 'visitor',
        full: false,
      });
    });

    it('dit à qui l’ouvre s’il est déjà ami, si c’est son lien, ou s’il est adulte', async () => {
      const leo = await createStudent('Léo', 'K7P3QX');
      const zoe = await createStudent('Zoé');
      const malik = await createStudent('Malik');
      await befriend(leo.id, zoe.id);
      const adult = await User.create({ role: 'follower', email: 'parent@example.com' });

      assert.strictEqual(await relation(zoe.id), 'friend');
      assert.strictEqual(await relation(malik.id), 'none');
      assert.strictEqual(await relation(leo.id), 'self');
      assert.strictEqual(await relation(adult.id), 'adult');
    });

    it('voit l’enfant, et non l’adulte, dans l’espace d’un enfant rattaché (US-58)', async () => {
      const leo = await createStudent('Léo', 'K7P3QX');
      const parent = await User.create({ role: 'follower', email: 'parent@example.com' });
      // créer l'enfant ouvre la session sur son espace
      const session: { userId: number; actingAs?: number } = { userId: parent.id };
      await agent.post('/api/family/children', {
        session,
        body: { firstName: 'Lila', track: '3eme-2026-2027', avatar: 'cat' },
      });
      const lila = session.actingAs!;

      const viewed = async () =>
        (await agent.get('/api/friend-links/K7P3QX', { session })).data.relation;
      assert.strictEqual(await viewed(), 'none');
      await befriend(leo.id, lila);
      assert.strictEqual(await viewed(), 'friend');
    });

    it('dit quand qui invite a déjà 30 amis', async () => {
      const leo = await createStudent('Léo', 'K7P3QX');
      for (let i = 0; i < 30; i++) {
        await befriend(leo.id, (await createStudent(`Ami ${i}`)).id);
      }

      const res = await agent.get('/api/friend-links/K7P3QX');

      assert.strictEqual(res.data.full, true);
    });

    it('répond 404 pour un code inconnu, et 429 après 10', async () => {
      await createStudent('Léo', 'K7P3QX');
      for (let i = 0; i < 10; i++) {
        assert.strictEqual((await agent.get('/api/friend-links/AAAAAA')).statusCode, 404);
      }

      const res = await agent.get('/api/friend-links/K7P3QX');

      assert.strictEqual(res.statusCode, 429);
    });

    it('refuse un code trop long', async () => {
      const res = await agent.get(`/api/friend-links/${'A'.repeat(30)}`);

      assert.strictEqual(res.statusCode, 400);
    });
  });

  describe('les amis ailleurs', function () {
    it('rend amis au premier lien de connexion, pas avant : une adresse inventée ne fait pas d’ami', async () => {
      const leo = await createStudent('Léo', 'K7P3QX');
      const friendsOfLeo = async () =>
        (await agent.get('/api/friends', as(leo.id))).data.friends.map(
          (f: { firstName: string }) => f.firstName,
        );

      await signUpFromLink('zoe@example.com');
      assert.deepStrictEqual(await friendsOfLeo(), []);

      const zoe = (await User.where({ email: 'zoe@example.com' }).first())!;
      assert.strictEqual((await loginAs(zoe)).statusCode, 200);
      assert.deepStrictEqual(await friendsOfLeo(), ['Zoé']);
    });

    it('rend amis à l’inscription depuis un lien, sans bloquer sur un code faux', async () => {
      const leo = await createStudent('Léo', 'K7P3QX');
      const signUp = (email: string, friendCode: string) =>
        agent.post('/api/accounts/signup', {
          body: {
            firstName: 'Zoé',
            email,
            parentEmail: 'parent@example.com',
            track: '3eme-2026-2027',
            dataNoticeRead: true,
            friendCode,
          },
        });

      assert.strictEqual((await signUp('zoe@example.com', 'k7p3qx')).statusCode, 204);
      assert.strictEqual((await signUp('malik@example.com', 'AAAAAA')).statusCode, 204);

      const zoe = (await User.where({ email: 'zoe@example.com' }).first())!;
      const malik = (await User.where({ email: 'malik@example.com' }).first())!;
      assert.match(zoe.friend_code ?? '', /^[A-HJ-NP-Z2-9]{6}$/);
      await loginAs(zoe);
      await loginAs(malik);
      const list = await agent.get('/api/friends', as(leo.id));
      assert.deepStrictEqual(
        list.data.friends.map((f: { firstName: string }) => f.firstName),
        ['Zoé'],
      );
      assert.strictEqual(await Friendship.where({ friend_id: malik.id }).count(), 0);
    });

    it('supprime les amitiés avec le compte', async () => {
      const leo = await createStudent('Léo');
      const zoe = await createStudent('Zoé');
      await befriend(leo.id, zoe.id);

      const res = await agent.delete('/api/accounts/me', as(zoe.id));

      assert.strictEqual(res.statusCode, 204);
      assert.deepStrictEqual((await agent.get('/api/friends', as(leo.id))).data.friends, []);
    });

    it('montre au suivi complet le prénom des amis, pas à l’encouragement', async () => {
      const leo = await createStudent('Léo');
      const zoe = await createStudent('Zoé');
      await befriend(leo.id, zoe.id);
      const follow = async (email: string, access: 'full' | 'encouragement') => {
        const adult = await User.create({ role: 'follower', email });
        await Follower.create({
          student_id: leo.id,
          user_id: adult.id,
          email,
          access,
          status: 'accepted',
        });
        return adult;
      };
      const parent = await follow('parent@example.com', 'full');
      const mamie = await follow('mamie@example.com', 'encouragement');

      const full = await agent.get('/api/family', as(parent.id));
      const encouragement = await agent.get('/api/family', as(mamie.id));

      assert.deepStrictEqual(full.data.students[0].full.friends, ['Zoé']);
      assert.strictEqual(encouragement.data.students[0].full, null);
    });
  });
});
