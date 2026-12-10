import { dev } from '@igojs/server';
import assert from 'assert';

import { deletionDate, purgeAccounts } from '../../../app/features/accounts/retention.service';
import EmailChange from '../../../app/models/EmailChange';
import Follower from '../../../app/models/Follower';
import LoginLink from '../../../app/models/LoginLink';
import User from '../../../app/models/User';
import type { UserRow } from '../../../app/models/User';
import { parisTodayYmd } from '../../../app/shared/dates';
import { outbox } from '../../../app/shared/mail';

dev.test();

const agent = dev.agent;
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

const monthsAgo = (n: number, from = new Date()) => {
  const d = new Date(from);
  d.setMonth(d.getMonth() - n);
  return d;
};

const createStudent = (row: Partial<UserRow> = {}) =>
  User.create({
    role: 'student',
    email: 'leo@example.com',
    first_name: 'Léo',
    track: '3eme-2026-2027',
    last_login_at: monthsAgo(12),
    ...row,
  });

const createAdult = async (
  studentId: number,
  email: string,
  access: 'full' | 'encouragement',
  createdAt = new Date(),
) => {
  const adult = await User.create({ role: 'follower', email, last_login_at: new Date() });
  await adult.update({ created_at: createdAt });
  await Follower.create({
    student_id: studentId,
    user_id: adult.id,
    email,
    access,
    status: 'accepted',
    accepted_at: new Date(),
  });
  return adult;
};

const reload = (id: number) => User.find(id);

describe('accounts/retention', function () {
  beforeEach(() => {
    outbox.length = 0;
  });

  describe('la dernière visite', function () {
    it('est notée par une requête authentifiée, et annule les avertissements', async () => {
      const student = await createStudent({
        last_seen_at: monthsAgo(6),
        deletion_warned_at: new Date(),
      });

      await agent.get('/api/accounts/me', { session: { userId: student.id } });

      const seen = (await reload(student.id))!;
      assert.ok(seen.last_seen_at!.getTime() > Date.now() - HOUR);
      assert.strictEqual(seen.deletion_warned_at, null);
    });

    it('n’est écrite qu’une fois par jour', async () => {
      const lastSeen = monthsAgo(1);
      const student = await createStudent({ last_seen_at: lastSeen });

      await agent.get('/api/accounts/me', {
        session: { userId: student.id, seenOn: parisTodayYmd() },
      });

      const seen = (await reload(student.id))!;
      assert.ok(Math.abs(seen.last_seen_at!.getTime() - lastSeen.getTime()) < 1000);
    });
  });

  describe('un élève inactif', function () {
    it('est averti 30 jours avant, puis 7 jours avant, puis supprimé avec ses adultes', async () => {
      const lastSeen = monthsAgo(12);
      const student = await createStudent({ last_seen_at: lastSeen });
      const parent = await createAdult(student.id, 'parent@example.com', 'full', lastSeen);
      const aunt = await createAdult(student.id, 'tante@example.com', 'encouragement', lastSeen);
      const sixMonths = monthsAgo(-6, lastSeen).getTime();

      await purgeAccounts(new Date(sixMonths - 31 * DAY));
      assert.strictEqual(outbox.length, 0);

      const firstWarning = new Date(sixMonths - 30 * DAY + HOUR);
      await purgeAccounts(firstWarning);
      // l'élève et l'adulte en suivi complet, pas celui en encouragement
      assert.deepStrictEqual(
        outbox.map((m) => [m.to, m.data.reminder, !!m.data.formal]),
        [
          ['leo@example.com', false, false],
          ['parent@example.com', false, true],
        ],
      );
      assert.strictEqual(outbox[0].data.months, 5);
      assert.match(outbox[1].subject, /^le compte Nitroz de Léo sera supprimé le \d+ \S+$/);

      // la tâche peut tourner deux fois de suite
      await purgeAccounts(firstWarning);
      assert.strictEqual(outbox.length, 2);

      const deletion = deletionDate((await reload(student.id))!).getTime();
      await purgeAccounts(new Date(deletion - 8 * DAY));
      assert.strictEqual(outbox.length, 2);

      const reminder = new Date(deletion - 7 * DAY + HOUR);
      await purgeAccounts(reminder);
      await purgeAccounts(reminder);
      assert.deepStrictEqual(
        outbox.slice(2).map((m) => [m.to, m.data.reminder]),
        [
          ['leo@example.com', true],
          ['parent@example.com', true],
        ],
      );
      assert.match(outbox[2].subject, /^Rappel : ton compte Nitroz sera supprimé le /);

      const announced = deletionDate((await reload(student.id))!).getTime();
      await purgeAccounts(new Date(announced - HOUR));
      assert.ok(await reload(student.id));

      await purgeAccounts(new Date(announced + HOUR));
      assert.strictEqual(await reload(student.id), null);
      assert.strictEqual(await reload(parent.id), null);
      assert.strictEqual(await reload(aunt.id), null);
      assert.strictEqual(outbox.length, 4);
    });

    it('est averti à l’heure même quand février raccourcit les mois', async () => {
      // 6 mois après le 01/09/2025, c'est le 01/03/2026 : l'e-mail part dès le 30/01
      await createStudent({ last_seen_at: new Date(2025, 8, 1, 12) });

      await purgeAccounts(new Date(2026, 0, 30, 11));
      assert.strictEqual(outbox.length, 0);

      await purgeAccounts(new Date(2026, 0, 30, 13));
      assert.strictEqual(outbox.length, 1);
      assert.strictEqual(outbox[0].data.date, '1 mars');
    });

    it('n’est jamais supprimé sans le rappel, même si la tâche a pris du retard', async () => {
      const student = await createStudent({ last_seen_at: monthsAgo(12) });

      // la tâche ne tourne qu'un an après : le premier e-mail part, la date recule
      await purgeAccounts();
      assert.ok(await reload(student.id));
      assert.strictEqual(outbox.length, 1);
      const announced = deletionDate((await reload(student.id))!);
      assert.ok(announced.getTime() >= Date.now() + 29 * DAY);
    });

    it('n’est pas averti s’il vient tous les jours sans se reconnecter', async () => {
      const student = await createStudent({
        last_login_at: monthsAgo(12),
        last_seen_at: new Date(),
      });

      await purgeAccounts(new Date(Date.now() + 100 * DAY));

      assert.ok(await reload(student.id));
      assert.strictEqual(outbox.length, 0);
    });

    it('garde son compte s’il revient après l’avertissement', async () => {
      // suppression dans 20 à 23 jours selon les mois : loin des bornes, la base arrondit à la seconde
      const student = await createStudent({
        last_seen_at: monthsAgo(6, new Date(Date.now() + 20 * DAY)),
      });
      await purgeAccounts();
      assert.strictEqual(outbox.length, 1);

      await agent.get('/api/accounts/me', { session: { userId: student.id } });
      await purgeAccounts(new Date(Date.now() + 60 * DAY));

      const kept = (await reload(student.id))!;
      assert.strictEqual(kept.deletion_warned_at, null);
      assert.strictEqual(outbox.length, 1);
    });
  });

  describe('un compte jamais activé', function () {
    it('est supprimé au bout de 30 jours, sans e-mail', async () => {
      const old = await createStudent({
        last_login_at: null,
        created_at: new Date(Date.now() - 31 * DAY),
      });
      const recent = await createStudent({
        email: 'lea@example.com',
        last_login_at: null,
        created_at: new Date(Date.now() - 29 * DAY),
      });

      await purgeAccounts();

      assert.strictEqual(await reload(old.id), null);
      assert.ok(await reload(recent.id));
      assert.strictEqual(outbox.length, 0);
    });
  });

  describe('un adulte', function () {
    it('est gardé tant qu’il suit un élève, même sans venir', async () => {
      const student = await createStudent({ last_seen_at: new Date() });
      const parent = await createAdult(student.id, 'parent@example.com', 'full');
      await parent.update({ last_login_at: monthsAgo(12) });

      await purgeAccounts();

      assert.ok(await reload(parent.id));
    });

    it('est supprimé quand il ne suit plus personne', async () => {
      const student = await createStudent({ last_seen_at: new Date() });
      const parent = await createAdult(student.id, 'parent@example.com', 'full', monthsAgo(2));
      await User.delete(student.id);

      await purgeAccounts();

      assert.strictEqual(await reload(parent.id), null);
    });

    // US-58 : le parent crée son compte avant l'enfant, donc il n'en suit aucun
    // le temps de s'y mettre — y compris avant d'avoir cliqué son premier lien
    it('est gardé le temps qu’il crée son enfant', async () => {
      const parent = await User.create({ role: 'follower', email: 'claire@example.com' });

      await purgeAccounts();

      assert.ok(await reload(parent.id));
    });

    it('est gardé après s’être connecté, tant qu’il n’a pas créé son enfant', async () => {
      const parent = await User.create({
        role: 'follower',
        email: 'claire@example.com',
        last_login_at: new Date(),
      });

      await purgeAccounts();

      assert.ok(await reload(parent.id));
    });

    it('est supprimé s’il n’a toujours créé personne au bout de 30 jours', async () => {
      const parent = await User.create({ role: 'follower', email: 'claire@example.com' });
      await parent.update({ created_at: monthsAgo(2) });

      await purgeAccounts();

      assert.strictEqual(await reload(parent.id), null);
    });
  });

  describe('les liens et les invitations', function () {
    it('purge ce qui a expiré, et garde l’accord du parent prévenu', async () => {
      const student = await createStudent({ last_seen_at: new Date() });
      const link = (expires: number, n: number) => ({
        user_id: student.id,
        token_hash: String(n).repeat(64),
        expires_at: new Date(Date.now() + expires),
      });
      await LoginLink.create({ ...link(-25 * HOUR, 1), code_hash: 'a'.repeat(64) });
      const freshLink = await LoginLink.create({
        ...link(-23 * HOUR, 2),
        code_hash: 'b'.repeat(64),
      });
      await EmailChange.create({ ...link(-25 * HOUR, 3), new_email: 'old@example.com' });
      const freshChange = await EmailChange.create({
        ...link(-23 * HOUR, 4),
        new_email: 'new@example.com',
      });
      const invitation = (email: string, consent: boolean, expires: number, n: number) =>
        Follower.create({
          student_id: student.id,
          email,
          consent,
          status: 'invited',
          token_hash: String(n).repeat(64),
          expires_at: new Date(Date.now() + expires),
        });
      await invitation('vieille@example.com', false, -31 * DAY, 5);
      const recent = await invitation('recente@example.com', false, -29 * DAY, 6);
      const consent = await invitation('parent@example.com', true, -60 * DAY, 7);

      await purgeAccounts();
      await purgeAccounts();

      assert.deepStrictEqual(
        (await LoginLink.where({ user_id: student.id }).list()).map((l) => l.id),
        [freshLink.id],
      );
      assert.deepStrictEqual(
        (await EmailChange.where({ user_id: student.id }).list()).map((c) => c.id),
        [freshChange.id],
      );
      assert.deepStrictEqual(
        (await Follower.where({ student_id: student.id }).list()).map((f) => f.id).toSorted(),
        [recent.id, consent.id].toSorted(),
      );
    });
  });
});
