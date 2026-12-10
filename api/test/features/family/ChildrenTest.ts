import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { dev } from '@igojs/server';
import assert from 'assert';

import { purgeAccounts } from '../../../app/features/accounts/retention.service';
import Follower from '../../../app/models/Follower';
import StudySchedule from '../../../app/models/StudySchedule';
import User from '../../../app/models/User';
import { outbox } from '../../../app/shared/mail';

dev.test();

const agent = dev.agent;

const DAY = 24 * 60 * 60 * 1000;
const CHILD = { firstName: 'Lila', track: '4eme-2026-2027', avatar: 'cat' };

const createAdult = (email = 'parent@example.com') => User.create({ role: 'follower', email });

// L'agent mute l'objet session passé en option : on le garde d'une requête à
// l'autre, comme un navigateur garde son cookie, et on le relit pour vérifier.
type Session = { userId?: number; actingAs?: number };

const addChild = (session: Session, body: Record<string, unknown> = CHILD) =>
  agent.post('/api/family/children', { session, body });

// Un adulte, son enfant rattaché, et la session ouverte sur l'espace de l'enfant
const withChild = async (email = 'parent@example.com') => {
  const adult = await createAdult(email);
  const session: Session = { userId: adult.id };
  const res = await addChild(session);
  return { adult, child: res.data as { id: number; firstName: string }, session };
};

describe('api/family/children', function () {
  beforeEach(function () {
    outbox.length = 0;
  });

  describe('POST /api/family/children', function () {
    it('crée un élève sans adresse, rattaché à l’adulte', async function () {
      const adult = await createAdult();
      const res = await addChild({ userId: adult.id });

      assert.strictEqual(res.statusCode, 201);
      assert.strictEqual(res.data.firstName, 'Lila');

      const child = await User.find(res.data.id);
      assert.strictEqual(child?.role, 'student');
      assert.strictEqual(child?.email, null);
      assert.strictEqual(child?.linked_to, adult.id);
      assert.strictEqual(child?.track, '4eme-2026-2027');
      assert.strictEqual(child?.avatar, 'cat');
      // la bienvenue est déjà faite, et l'accord du parent est posé à la création
      assert.ok(child?.onboarded_at);
      assert.ok(child?.parent_consent_at);
      assert.ok(await StudySchedule.where({ student_id: res.data.id }).first());
    });

    it('fait suivre l’enfant par son adulte, en accès complet et sans invitation', async function () {
      const adult = await createAdult();
      const res = await addChild({ userId: adult.id });

      const link = await Follower.where({ student_id: res.data.id }).first();
      assert.strictEqual(link?.user_id, adult.id);
      assert.strictEqual(link?.access, 'full');
      assert.strictEqual(link?.status, 'accepted');
      assert.strictEqual(link?.email, 'parent@example.com');
      assert.strictEqual(link?.token_hash, null);
    });

    it('n’envoie aucun e-mail', async function () {
      await withChild();

      assert.deepStrictEqual(outbox, []);
    });

    it('fait arriver l’adulte sur l’espace de l’enfant', async function () {
      const { child, session } = await withChild();

      assert.strictEqual(session.actingAs, child.id);
      const me = await agent.get('/api/accounts/me', { session });
      assert.strictEqual(me.data.id, child.id);
      assert.strictEqual(me.data.role, 'student');
      assert.strictEqual(me.data.actingFor.childFirstName, 'Lila');
      assert.strictEqual(me.data.email, null);
    });

    it('laisse deux comptes rattachés coexister sans adresse', async function () {
      const adult = await createAdult();
      const first = await addChild({ userId: adult.id });
      const second = await addChild({ userId: adult.id }, { ...CHILD, firstName: 'Noé' });

      assert.strictEqual(first.statusCode, 201);
      assert.strictEqual(second.statusCode, 201);
      assert.strictEqual((await User.where({ linked_to: adult.id }).list()).length, 2);
    });

    it('accepte un parcours fermé, que l’inscription publique refuse', async function () {
      // c'est tout l'intérêt du compte rattaché : entrer sur un parcours pas encore ouvert
      const root = fs.mkdtempSync(path.join(os.tmpdir(), 'parcours-'));
      fs.mkdirSync(path.join(root, 'cm1-test'));
      fs.writeFileSync(
        path.join(root, 'cm1-test', 'parcours.md'),
        '---\nnom: CM1, 2026-2027\nprogramme: CM1\ndate-fin: 2027-07-03\nouvert: non\n---\n',
      );
      const before = process.env.CHAPTERS_DIR;
      process.env.CHAPTERS_DIR = root;
      try {
        const adult = await createAdult();
        const closed = await addChild({ userId: adult.id }, { ...CHILD, track: 'cm1-test' });

        assert.strictEqual(closed.statusCode, 201);

        // la même classe est refusée à l'inscription publique
        const signUp = await agent.post('/api/accounts/signup', {
          body: {
            firstName: 'Lila',
            email: 'lila@example.com',
            parentEmail: 'maman@example.com',
            track: 'cm1-test',
            dataNoticeRead: true,
          },
        });
        assert.strictEqual(signUp.statusCode, 400);
        assert.strictEqual(signUp.data.type, '/problems/track-closed');
      } finally {
        if (before === undefined) {
          delete process.env.CHAPTERS_DIR;
        } else {
          process.env.CHAPTERS_DIR = before;
        }
        fs.rmSync(root, { recursive: true });
      }
    });

    it('refuse un prénom vide', async function () {
      const adult = await createAdult();
      const res = await addChild({ userId: adult.id }, { ...CHILD, firstName: '  ' });

      assert.strictEqual(res.statusCode, 400);
      assert.strictEqual(res.data.errors[0].path, 'firstName');
    });

    it('refuse une classe inconnue', async function () {
      const adult = await createAdult();
      const res = await addChild({ userId: adult.id }, { ...CHILD, track: 'ce2-1998-1999' });

      assert.strictEqual(res.statusCode, 400);
      assert.strictEqual(res.data.type, '/problems/track-unknown');
    });

    it('refuse un élève : seul un adulte crée un enfant', async function () {
      const student = await User.create({ role: 'student', email: 'leo@example.com' });
      const res = await addChild({ userId: student.id });

      assert.strictEqual(res.statusCode, 403);
      assert.strictEqual(res.data.type, '/problems/followers-only');
    });

    it('refuse sans session', async function () {
      const res = await agent.post('/api/family/children', { body: CHILD });

      assert.strictEqual(res.statusCode, 401);
    });
  });

  describe('POST /api/family/children/:id/enter', function () {
    it('ouvre l’espace de l’enfant sans déconnecter l’adulte', async function () {
      const { adult, child } = await withChild();
      // on repart d'une session d'adulte, comme après un retour
      const session: Session = { userId: adult.id };
      const res = await agent.post(`/api/family/children/${child.id}/enter`, { session });

      assert.strictEqual(res.statusCode, 204);
      // qui s'est authentifié ne change jamais : la bascule s'ajoute
      assert.strictEqual(session.userId, adult.id);
      assert.strictEqual(session.actingAs, child.id);
    });

    it('refuse l’enfant d’un autre adulte', async function () {
      const adult = await createAdult();
      const { child } = await withChild('autre@example.com');

      const res = await agent.post(`/api/family/children/${child.id}/enter`, {
        session: { userId: adult.id },
      });

      assert.strictEqual(res.statusCode, 403);
      assert.strictEqual(res.data.type, '/problems/not-linked');
    });

    it('refuse un élève autonome, même suivi en accès complet', async function () {
      const adult = await createAdult();
      const student = await User.create({ role: 'student', email: 'leo@example.com' });
      await Follower.create({
        student_id: student.id,
        user_id: adult.id,
        email: adult.email!,
        access: 'full',
        status: 'accepted',
      });

      const res = await agent.post(`/api/family/children/${student.id}/enter`, {
        session: { userId: adult.id },
      });

      assert.strictEqual(res.statusCode, 403);
    });

    it('refuse un identifiant qui n’existe pas', async function () {
      const adult = await createAdult();
      const res = await agent.post('/api/family/children/999999/enter', {
        session: { userId: adult.id },
      });

      assert.strictEqual(res.statusCode, 403);
    });
  });

  describe('POST /api/family/children/leave', function () {
    it('ramène l’adulte à son espace', async function () {
      const { adult, session } = await withChild();

      const res = await agent.post('/api/family/children/leave', { session });
      assert.strictEqual(res.statusCode, 204);
      assert.strictEqual(session.actingAs, undefined);

      const me = await agent.get('/api/accounts/me', { session });
      assert.strictEqual(me.data.id, adult.id);
      assert.strictEqual(me.data.role, 'follower');
      assert.strictEqual(me.data.actingFor, null);
    });
  });

  describe('la session basculée', function () {
    it('donne les séances du jour de l’enfant', async function () {
      const { session } = await withChild();

      const res = await agent.get('/api/today', { session });
      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.data.firstName, 'Lila');
    });

    it('refuse l’espace famille', async function () {
      const { session } = await withChild();

      const res = await agent.get('/api/family', { session });
      assert.strictEqual(res.statusCode, 403);
      assert.strictEqual(res.data.type, '/problems/switched-session');
    });

    it('refuse les invitations', async function () {
      const { session } = await withChild();

      const res = await agent.get('/api/followers', { session });
      assert.strictEqual(res.statusCode, 403);
    });

    it('refuse la suppression du compte adulte', async function () {
      const { adult, session } = await withChild();

      const res = await agent.delete('/api/accounts/me', { session });
      assert.strictEqual(res.statusCode, 403);
      assert.ok(await User.find(adult.id));
    });

    it('refuse l’administration, comme à tout visiteur', async function () {
      process.env.ADMIN_EMAILS = 'admin@example.com';
      try {
        const { session } = await withChild('admin@example.com');
        const res = await agent.get('/api/admin/dashboard', { session });
        assert.strictEqual(res.statusCode, 404);
      } finally {
        delete process.env.ADMIN_EMAILS;
      }
    });

    it('refuse de donner une adresse au compte rattaché', async function () {
      const { session } = await withChild();

      const res = await agent.post('/api/accounts/email', {
        session,
        body: { email: 'lila@example.com' },
      });

      assert.strictEqual(res.statusCode, 403);
      assert.deepStrictEqual(outbox, []);
    });

    it('rend la main quand l’enfant a disparu, sans déconnecter l’adulte', async function () {
      const { adult, child, session } = await withChild();
      await User.delete(child.id);

      const res = await agent.get('/api/today', { session });
      assert.strictEqual(res.statusCode, 403);
      assert.strictEqual(session.userId, adult.id);
      assert.strictEqual(session.actingAs, undefined);
    });
  });

  describe('le lien de connexion', function () {
    it('ne part jamais vers un compte rattaché', async function () {
      await withChild();

      // sans adresse, l'enfant est introuvable par cette route : seul le parent reçoit
      const res = await agent.post('/api/accounts/login-links', {
        body: { email: 'parent@example.com' },
      });

      assert.strictEqual(res.statusCode, 204);
      assert.deepStrictEqual(
        outbox.map((m) => m.to),
        ['parent@example.com'],
      );
    });
  });

  describe('la rétention', function () {
    it('garde un compte rattaché que son adulte n’a jamais ouvert', async function () {
      const { child } = await withChild();
      // un élève autonome serait supprimé 30 jours après son inscription sans connexion
      await User.where({ id: child.id }).update({ created_at: new Date(Date.now() - 60 * DAY) });

      await purgeAccounts();

      assert.ok(await User.find(child.id));
      assert.deepStrictEqual(outbox, []);
    });

    it('emporte les comptes rattachés avec leur adulte', async function () {
      const { adult, child } = await withChild();

      await User.delete(adult.id);

      assert.strictEqual(await User.find(child.id), null);
    });
  });
});
