import { dev } from '@igojs/server';
import assert from 'assert';

import ChapterProgress from '../../../app/models/ChapterProgress';
import EmailChange from '../../../app/models/EmailChange';
import Follower from '../../../app/models/Follower';
import StudySchedule from '../../../app/models/StudySchedule';
import LoginLink from '../../../app/models/LoginLink';
import Reward from '../../../app/models/Reward';
import StudySession from '../../../app/models/StudySession';
import User from '../../../app/models/User';
import { parisToday } from '../../../app/shared/dates';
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

const requestLink = (email: string) => agent.post('/api/accounts/login-links', { body: { email } });
const signUpAdult = (values = {}) =>
  agent.post('/api/accounts/signup/adult', {
    body: {
      firstName: 'Claire',
      email: 'Claire@Example.com ',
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
  User.create({
    role: 'student',
    email: 'leo@example.com',
    first_name: 'Léo',
    track: '3eme-2026-2027',
  });

const errorPaths = (res: { data: { errors?: { path: string }[] } }) =>
  (res.data.errors || []).map((e) => e.path);

const requestChange = async (userId: number, email = 'nouveau@example.com') => {
  await agent.post('/api/accounts/email', { session: { userId }, body: { email } });
  const link = String(outbox.at(-1)?.data.link);
  return link.slice(link.lastIndexOf('/') + 1);
};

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
      assert.strictEqual(follower?.access, 'full');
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

    it('demande de choisir sa classe', async () => {
      const res = await signUp({ track: undefined });

      assert.strictEqual(res.statusCode, 400);
      assert.deepStrictEqual(
        res.data.errors.map((e: { path: string; message: string }) => [e.path, e.message]),
        [['track', 'Choisis ta classe.']],
      );
    });

    it('dit sa classe au parent prévenu', async () => {
      await signUp();

      assert.strictEqual(outbox[0].subject, 'Léo a créé son compte pour réviser sa 3ème');
      assert.strictEqual(outbox[0].data.saClasse, 'sa 3ème');
    });

    it('accorde l’article sur une classe du primaire', async () => {
      await signUp({ track: 'cm1-2026-2027' });

      assert.strictEqual(outbox[0].subject, 'Léo a créé son compte pour réviser son CM1');
      assert.strictEqual(outbox[0].data.saClasse, 'son CM1');
    });

    it('inscrit en 2nde, sans parler du brevet au parent', async () => {
      const res = await signUp({ track: '2nde-2026-2027' });

      assert.strictEqual(res.statusCode, 204);
      const student = await User.where({ email: 'leo@example.com' }).first();
      assert.strictEqual(student?.track, '2nde-2026-2027');
      assert.strictEqual(outbox[0].subject, 'Léo a créé son compte pour réviser sa 2nde');
      assert.doesNotMatch(JSON.stringify(outbox[0]), /brevet/i);
    });

    it('refuse un programme qui n’est pas ouvert', async () => {
      const res = await signUp({ track: '3eme-2099-2100' });

      assert.strictEqual(res.statusCode, 400);
      assert.strictEqual(res.data.type, '/problems/track-closed');
    });

    it('refuse l’adresse d’un compte parent pour un élève : une personne, un rôle', async () => {
      await User.create({ role: 'follower', email: 'leo@example.com' });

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

  describe('POST /api/accounts/signup/adult', function () {
    it('crée le compte adulte et lui envoie un lien, sans prévenir personne', async () => {
      const res = await signUpAdult();

      assert.strictEqual(res.statusCode, 204);
      const adult = await User.where({ email: 'claire@example.com' }).first();
      assert.ok(adult);
      assert.strictEqual(adult.role, 'follower');
      assert.strictEqual(adult.first_name, 'Claire');
      assert.strictEqual(adult.track, null);

      assert.deepStrictEqual(
        outbox.map((m) => [m.template, m.to]),
        [['login-link', 'claire@example.com']],
      );
    });

    it('vouvoie l’adulte dans son lien de connexion', async () => {
      await signUpAdult();

      const mail = outbox.at(-1);
      assert.strictEqual(mail?.data.formal, true);
      assert.match(String(mail?.subject), /Votre lien/);
    });

    it('reprend les invitations en attente adressées à lui', async () => {
      const student = await createStudent();
      await Follower.create({
        student_id: student.id,
        email: 'claire@example.com',
        access: 'full',
        consent: true,
        status: 'invited',
        invited_by: student.id,
      });

      await signUpAdult();

      const adult = await User.where({ email: 'claire@example.com' }).first();
      const follower = await Follower.where({ student_id: student.id }).first();
      assert.strictEqual(follower?.user_id, adult?.id);
      // l'accord parental se donne par le lien reçu, pas en s'inscrivant
      assert.strictEqual(follower?.status, 'invited');
      const after = await User.find(student.id);
      assert.strictEqual(after?.parent_consent_at, null);
    });

    it('renvoie un lien à un adulte déjà inscrit, sans créer de doublon', async () => {
      await signUpAdult();
      outbox.length = 0;

      const res = await signUpAdult({ firstName: 'Claire B.' });

      assert.strictEqual(res.statusCode, 204);
      assert.strictEqual(await User.where({ email: 'claire@example.com' }).count(), 1);
      assert.deepStrictEqual(
        outbox.map((m) => m.template),
        ['login-link'],
      );
    });

    it('refuse l’adresse d’un élève', async () => {
      await createStudent();

      const res = await signUpAdult({ email: 'leo@example.com' });

      assert.strictEqual(res.statusCode, 409);
      assert.deepStrictEqual(errorPaths(res), ['email']);
    });

    it('refuse un prénom vide, une adresse invalide ou la case non cochée', async () => {
      assert.deepStrictEqual(errorPaths(await signUpAdult({ firstName: ' ' })), ['firstName']);
      assert.deepStrictEqual(errorPaths(await signUpAdult({ email: 'pas-une-adresse' })), [
        'email',
      ]);
      assert.deepStrictEqual(errorPaths(await signUpAdult({ dataNoticeRead: false })), [
        'dataNoticeRead',
      ]);
    });

    it('ne demande ni classe ni adresse de parent', async () => {
      const res = await signUpAdult({ track: '3eme-2026-2027', parentEmail: 'x@example.com' });

      assert.strictEqual(res.statusCode, 204);
      const adult = await User.where({ email: 'claire@example.com' }).first();
      assert.strictEqual(adult?.track, null);
      assert.strictEqual(await Follower.where({ email: 'x@example.com' }).count(), 0);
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
      assert.strictEqual(outbox.at(-1)?.data.formal, false);
    });

    it('n’envoie pas plus de 5 liens par jour au même compte, et le dit au 6e', async () => {
      await createStudent();
      for (let i = 0; i < 5; i++) {
        assert.strictEqual((await requestLink('leo@example.com')).statusCode, 204);
      }

      const res = await requestLink('leo@example.com');

      assert.strictEqual(res.statusCode, 429);
      assert.strictEqual(res.data.type, '/problems/login-links-quota');
      assert.strictEqual(res.data.errors[0].path, 'email');
      assert.strictEqual(outbox.filter((m) => m.template === 'login-link').length, 5);
    });

    it('répond pareil pour une adresse sans compte : le quota ne dit pas qui a un compte', async () => {
      for (let i = 0; i < 5; i++) {
        assert.strictEqual((await requestLink('personne@example.com')).statusCode, 204);
      }

      const res = await requestLink('personne@example.com');

      assert.strictEqual(res.statusCode, 429);
      assert.strictEqual(res.data.type, '/problems/login-links-quota');
      assert.deepStrictEqual(outbox, []);
    });

    it('vouvoie un adulte', async () => {
      await User.create({ role: 'follower', email: 'parent@example.com' });

      await agent.post('/api/accounts/login-links', { body: { email: 'parent@example.com' } });

      const mail = outbox.at(-1);
      assert.strictEqual(mail?.data.formal, true);
      assert.match(String(mail?.subject), /^Votre lien pour vous connecter/);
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
      const parent = await User.create({ role: 'follower', email: 'parent@example.com' });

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
        email: 'leo@example.com',
        firstName: 'Léo',
        avatar: null,
        onboarded: false,
        admin: false,
        actingFor: null,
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

  describe('GET /api/accounts/settings', function () {
    it('donne le prénom, l’avatar et les jours en vigueur', async () => {
      const student = await createStudent();
      await student.update({ avatar: 'fox' });
      await StudySchedule.create({
        student_id: student.id,
        days: ['mon', 'wed'],
        since: new Date(2026, 8, 1),
      });

      const res = await agent.get('/api/accounts/settings', { session: { userId: student.id } });

      assert.strictEqual(res.statusCode, 200);
      assert.deepStrictEqual(res.data, {
        firstName: 'Léo',
        avatar: 'fox',
        days: ['mon', 'wed'],
        programme: '3ème',
      });
    });

    it('répond 403 à un parent', async () => {
      const parent = await User.create({ role: 'follower', email: 'parent@example.com' });

      const res = await agent.get('/api/accounts/settings', { session: { userId: parent.id } });

      assert.strictEqual(res.statusCode, 403);
    });

    it('répond 401 sans session', async () => {
      const res = await agent.get('/api/accounts/settings');

      assert.strictEqual(res.statusCode, 401);
    });
  });

  describe('PUT /api/accounts/settings', function () {
    const settings = {
      firstName: ' Léon ',
      avatar: 'cat',
      days: ['fri', 'mon'],
    };

    it('enregistre les réglages ; les nouveaux jours valent à partir d’aujourd’hui', async () => {
      const student = await createStudent();
      const old = new Date(2026, 8, 1);
      await StudySchedule.create({ student_id: student.id, days: ['mon', 'tue'], since: old });

      const res = await agent.put('/api/accounts/settings', {
        session: { userId: student.id },
        body: settings,
      });

      assert.strictEqual(res.statusCode, 200);
      assert.deepStrictEqual(res.data, {
        firstName: 'Léon',
        avatar: 'cat',
        days: ['mon', 'fri'],
        programme: '3ème',
      });
      // la série passée garde les anciens jours
      const schedules = await StudySchedule.where({ student_id: student.id }).order('since').list();
      assert.deepStrictEqual(
        schedules.map((s) => [s.since.getTime(), s.days]),
        [
          [old.getTime(), ['mon', 'tue']],
          [parisToday().getTime(), ['mon', 'fri']],
        ],
      );
    });

    it('n’ajoute pas de jours quand ils ne changent pas', async () => {
      const student = await createStudent();
      await StudySchedule.create({
        student_id: student.id,
        days: ['mon', 'fri'],
        since: new Date(2026, 8, 1),
      });

      await agent.put('/api/accounts/settings', {
        session: { userId: student.id },
        body: settings,
      });

      assert.strictEqual(await StudySchedule.where({ student_id: student.id }).count(), 1);
    });

    it('refuse un prénom vide et aucun jour', async () => {
      const student = await createStudent();

      const res = await agent.put('/api/accounts/settings', {
        session: { userId: student.id },
        body: { ...settings, firstName: ' ', days: [] },
      });

      assert.strictEqual(res.statusCode, 400);
      assert.deepStrictEqual(errorPaths(res).toSorted(), ['days', 'firstName']);
    });

    it('répond 401 sans session', async () => {
      const res = await agent.put('/api/accounts/settings', { body: settings });

      assert.strictEqual(res.statusCode, 401);
    });
  });

  describe('POST /api/accounts/email', function () {
    it('envoie un lien de confirmation à la nouvelle adresse, sans changer l’ancienne', async () => {
      const student = await createStudent();

      const res = await agent.post('/api/accounts/email', {
        session: { userId: student.id },
        body: { email: ' Leo.Nouveau@Example.com' },
      });

      assert.strictEqual(res.statusCode, 204);
      assert.strictEqual((await User.find(student.id))?.email, 'leo@example.com');
      const mail = outbox.at(-1);
      assert.strictEqual(mail?.template, 'email-change');
      assert.strictEqual(mail?.to, 'leo.nouveau@example.com');
      assert.match(String(mail?.data.link), /\/compte\/adresse\/[\w-]+$/);
    });

    it('refuse l’adresse actuelle', async () => {
      const student = await createStudent();

      const res = await agent.post('/api/accounts/email', {
        session: { userId: student.id },
        body: { email: 'leo@example.com' },
      });

      assert.strictEqual(res.statusCode, 400);
      assert.strictEqual(res.data.type, '/problems/same-email');
    });

    it('refuse l’adresse d’un autre compte', async () => {
      const student = await createStudent();
      await User.create({ role: 'follower', email: 'parent@example.com' });

      const res = await agent.post('/api/accounts/email', {
        session: { userId: student.id },
        body: { email: 'parent@example.com' },
      });

      assert.strictEqual(res.statusCode, 409);
      assert.deepStrictEqual(errorPaths(res), ['email']);
      assert.strictEqual(outbox.length, 0);
    });

    it('répond 401 sans session', async () => {
      const res = await agent.post('/api/accounts/email', { body: { email: 'a@example.com' } });

      assert.strictEqual(res.statusCode, 401);
    });
  });

  describe('POST /api/accounts/email/confirm', function () {
    it('change l’adresse, y compris dans les suivis, et connecte', async () => {
      const student = await createStudent();
      const parent = await User.create({ role: 'follower', email: 'parent@example.com' });
      await Follower.create({
        student_id: student.id,
        user_id: parent.id,
        email: 'parent@example.com',
        access: 'full',
        status: 'accepted',
      });
      const token = await requestChange(parent.id, 'papa@example.com');

      const res = await agent.post('/api/accounts/email/confirm', { body: { token } });

      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.data.email, 'papa@example.com');
      assert.strictEqual((await User.find(parent.id))?.email, 'papa@example.com');
      assert.strictEqual((await Follower.first())?.email, 'papa@example.com');
    });

    it('ne sert qu’une fois', async () => {
      const student = await createStudent();
      const token = await requestChange(student.id);
      await agent.post('/api/accounts/email/confirm', { body: { token } });

      const res = await agent.post('/api/accounts/email/confirm', { body: { token } });

      assert.strictEqual(res.statusCode, 410);
      assert.strictEqual(res.data.type, '/problems/email-change-used');
    });

    it('ne marche plus au bout de 24 heures', async () => {
      const student = await createStudent();
      const token = await requestChange(student.id);
      await EmailChange.update({ expires_at: new Date(Date.now() - 1000) });

      const res = await agent.post('/api/accounts/email/confirm', { body: { token } });

      assert.strictEqual(res.statusCode, 410);
      assert.strictEqual(res.data.type, '/problems/email-change-expired');
    });

    it('refuse si l’adresse a été prise entre-temps', async () => {
      const student = await createStudent();
      const token = await requestChange(student.id);
      await User.create({ role: 'follower', email: 'nouveau@example.com' });

      const res = await agent.post('/api/accounts/email/confirm', { body: { token } });

      assert.strictEqual(res.statusCode, 409);
      assert.strictEqual((await User.find(student.id))?.email, 'leo@example.com');
    });

    it('ne connaît pas un jeton inventé', async () => {
      const res = await agent.post('/api/accounts/email/confirm', { body: { token: 'inconnu' } });

      assert.strictEqual(res.statusCode, 404);
    });

    it('refuse un corps sans jeton', async () => {
      const res = await agent.post('/api/accounts/email/confirm', { body: {} });

      assert.strictEqual(res.statusCode, 400);
    });
  });

  describe('POST /api/accounts/logout', function () {
    it('ferme la session', async () => {
      const student = await createStudent();

      const res = await agent.post('/api/accounts/logout', { session: { userId: student.id } });

      assert.strictEqual(res.statusCode, 204);
    });
  });

  describe('DELETE /api/accounts/me', function () {
    it('efface l’élève et toutes ses données, récompenses comprises, et prévient les adultes', async () => {
      const student = await createStudent();
      await Follower.create({
        student_id: student.id,
        email: 'mamie@example.com',
        access: 'encouragement',
        status: 'accepted',
      });
      await StudySchedule.create({ student_id: student.id, days: ['mon'], since: new Date() });
      await StudySession.create({
        student_id: student.id,
        track: '3eme-2026-2027',
        chapter: 'M01',
        worksheet: 1,
        kind: 'new',
        origin: 'suggested',
        step: 'lesson',
      });
      await ChapterProgress.create({
        student_id: student.id,
        track: '3eme-2026-2027',
        chapter: 'M01',
      });
      await Follower.create({
        student_id: student.id,
        email: 'parent@example.com',
        access: 'full',
      });
      await Reward.create({ student_id: student.id, label: 'Un film', at_session: 5 });

      const res = await agent.delete('/api/accounts/me', { session: { userId: student.id } });

      assert.strictEqual(res.statusCode, 204);
      assert.strictEqual(await User.count(), 0);
      assert.strictEqual(await StudySchedule.count(), 0);
      assert.strictEqual(await StudySession.count(), 0);
      assert.strictEqual(await ChapterProgress.count(), 0);
      assert.strictEqual(await Follower.count(), 0);
      assert.strictEqual(await Reward.count(), 0);
      // seul l'adulte qui suivait est prévenu, pas une invitation en attente
      assert.deepStrictEqual(
        outbox.filter((m) => m.template === 'student-deleted').map((m) => m.to),
        ['mamie@example.com'],
      );
    });

    it('un parent qui part ne suit plus personne ; l’élève garde tout', async () => {
      const student = await createStudent();
      const parent = await User.create({ role: 'follower', email: 'parent@example.com' });
      await Follower.create({
        student_id: student.id,
        user_id: parent.id,
        email: 'parent@example.com',
        access: 'full',
        status: 'accepted',
      });

      const res = await agent.delete('/api/accounts/me', { session: { userId: parent.id } });

      assert.strictEqual(res.statusCode, 204);
      assert.ok(await User.find(student.id));
      assert.strictEqual(await Follower.count(), 0);
    });

    it('répond 401 sans session', async () => {
      const res = await agent.delete('/api/accounts/me');

      assert.strictEqual(res.statusCode, 401);
    });
  });
});
