import type { Instance } from '@igojs/db';
import { cache, logger } from '@igojs/server';

import EmailChange from '../../models/EmailChange';
import Follower from '../../models/Follower';
import LoginLink from '../../models/LoginLink';
import StudySchedule from '../../models/StudySchedule';
import type { Weekday } from '../../models/StudySchedule';
import User, { isLinked } from '../../models/User';
import type { UserRow } from '../../models/User';
import { parisToday } from '../../shared/dates';
import { appUrl, sendMail } from '../../shared/mail';
import { randomCode, randomToken, sameHash, sha256 } from '../../shared/tokens';
import { addFriend, findByCode, renewCode } from '../friends/friends.service';
import { getTrack } from '../tracks/tracks.service';

const LOGIN_LINK_TTL = 15 * 60 * 1000;
export const INVITATION_TTL = 7 * 24 * 60 * 60 * 1000;
const EMAIL_CHANGE_TTL = 24 * 60 * 60 * 1000;
export const MAX_CODE_ATTEMPTS = 5;
// Au-delà, plus aucun lien ne part avant le lendemain : le site n'envoie pas de mails en rafale
export const MAX_LOGIN_LINKS_PER_DAY = 5;
const DAY = 24 * 60 * 60 * 1000;

export const findUserByEmail = (email: string) => User.where({ email }).first();

// Un lien et son code, envoyés ensemble ; seules leurs empreintes sont gardées.
// Faux si le quota du jour est atteint : rien n'est parti
export const sendLoginLink = async (user: UserRow): Promise<boolean> => {
  const sent = await LoginLink.where('user_id = ? AND created_at > ?', [
    user.id,
    new Date(Date.now() - DAY),
  ]).count();
  if (sent >= MAX_LOGIN_LINKS_PER_DAY) {
    logger.warn('login links quota reached', { user_id: user.id });
    return false;
  }
  const token = randomToken();
  const code = randomCode();
  await LoginLink.create({
    user_id: user.id,
    token_hash: sha256(token),
    code_hash: sha256(code),
    expires_at: new Date(Date.now() + LOGIN_LINK_TTL),
  });
  await sendMail({
    template: 'login-link',
    to: user.email,
    subject:
      user.role === 'follower'
        ? `Votre lien pour vous connecter à Nitroz : ${code}`
        : `Ton lien pour te connecter à Nitroz : ${code}`,
    // on tutoie l'élève, on vouvoie les adultes
    data: {
      firstName: user.first_name,
      formal: user.role === 'follower',
      link: appUrl(`/connexion/lien/${token}`),
      code,
    },
  });
  return true;
};

const UNKNOWN_REQUESTS = 'login-links-unknown';

// Une adresse sans compte a le même quota qu'un compte : la réponse ne dit pas qui en a un
export const countUnknownRequest = async (email: string): Promise<boolean> => {
  const key = email.toLowerCase();
  const n = ((await cache.get(UNKNOWN_REQUESTS, key)) as number | null) ?? 0;
  if (n >= MAX_LOGIN_LINKS_PER_DAY) {
    return false;
  }
  await cache.put(UNKNOWN_REQUESTS, key, n + 1, DAY / 1000);
  return true;
};

export type SignUpResult = { ok: true } | { conflict: 'email' | 'parentEmail' };

export const signUpStudent = async (input: {
  firstName: string;
  email: string;
  parentEmail: string;
  track: string;
  friendCode?: string;
}): Promise<SignUpResult> => {
  // Une personne, un rôle
  const existing = await findUserByEmail(input.email);
  if (existing && existing.role !== 'student') {
    return { conflict: 'email' };
  }
  const parent = await findUserByEmail(input.parentEmail);
  if (parent?.role === 'student') {
    return { conflict: 'parentEmail' };
  }

  // Déjà inscrit : on lui renvoie simplement un lien, sans le dire
  if (existing) {
    await sendLoginLink(existing);
    return { ok: true };
  }

  // inscrit depuis un lien d'ami : amis au premier lien de connexion ; un code faux ne bloque rien
  const friend = input.friendCode ? await findByCode(input.friendCode) : null;
  const student = await User.create({
    role: 'student',
    email: input.email,
    first_name: input.firstName,
    track: input.track,
    signup_friend_id: friend?.id ?? null,
  });
  await renewCode(student);

  // Le parent est prévenu ; son accord n'est pas attendu pour commencer
  const token = randomToken();
  await Follower.create({
    student_id: student.id,
    email: input.parentEmail,
    access: 'full',
    consent: true,
    status: 'invited',
    invited_by: student.id,
    token_hash: sha256(token),
    expires_at: new Date(Date.now() + INVITATION_TTL),
  });
  await sendParentNotice(
    input.parentEmail,
    input.firstName,
    programmeOf(input.track),
    token,
    false,
  );

  await sendLoginLink(student);
  return { ok: true };
};

// Le parent qui s'inscrit de lui-même (US-58), sans qu'aucun élève l'ait invité.
// Rien à envoyer à personne : il reçoit son lien de connexion, comme tout le monde.
export const signUpAdult = async (input: {
  firstName: string;
  email: string;
}): Promise<SignUpResult> => {
  const existing = await findUserByEmail(input.email);
  // Une personne, un rôle : une adresse d'élève ne devient pas un compte adulte
  if (existing && existing.role !== 'follower') {
    return { conflict: 'email' };
  }

  // Déjà inscrit : on lui renvoie simplement un lien, sans le dire
  if (existing) {
    await sendLoginLink(existing);
    return { ok: true };
  }

  const adult = await User.create({
    role: 'follower',
    email: input.email,
    first_name: input.firstName,
  });
  await attachPendingInvitations(adult);
  await sendLoginLink(adult);
  return { ok: true };
};

// Un élève l'avait déjà invité : le compte reprend ces invitations plutôt que de
// les laisser orphelines. Elles restent « invited » — l'accord parental se donne
// par le lien reçu, pas en s'inscrivant.
const attachPendingInvitations = async (adult: UserRow) => {
  await Follower.where({ email: adult.email, user_id: null, status: 'invited' }).update({
    user_id: adult.id,
  });
};

// Les classes du primaire sont masculines : « son CM1 » et non « sa CM1 ».
const MASCULINES = new Set(['CM1', 'CM2']);

// « sa 3ème », « son CM1 ». Un libellé inconnu reste nu : « révise 2nde ».
export const saClasse = (programme: string) =>
  MASCULINES.has(programme) ? `son ${programme}` : `sa ${programme}`;

// Le parent prévenu, et ses relances : chaque mail porte un nouveau lien, valable 7 jours
export const sendParentNotice = (
  to: string,
  firstName: string,
  programme: string,
  token: string,
  reminder: boolean,
) =>
  sendMail({
    template: 'parent-notice',
    to,
    subject: reminder
      ? `Rappel : ${firstName} révise ${saClasse(programme)} sur Nitroz`
      : `${firstName} a créé son compte pour réviser ${saClasse(programme)}`,
    data: {
      firstName,
      saClasse: saClasse(programme),
      reminder,
      link: appUrl(`/invitation/${token}`),
    },
  });

// La classe d'un élève, pour les e-mails : « 4ème », « 3ème »
export const programmeOf = (track: string | null) =>
  (track && getTrack(track)?.programme) || 'année';

export type LoginResult =
  | { user: UserRow }
  | { error: 'not_found' | 'expired' | 'used' | 'wrong_code' };

const isExpired = (link: { expires_at: Date; code_attempts: number }) =>
  link.expires_at.getTime() < Date.now() || link.code_attempts >= MAX_CODE_ATTEMPTS;

const useLink = async (link: Awaited<ReturnType<typeof LoginLink.find>>): Promise<LoginResult> => {
  const user = link && (await User.find(link.user_id));
  if (!link || !user) {
    return { error: 'not_found' };
  }
  // Un compte rattaché ne s'authentifie jamais seul : il n'existe qu'au travers
  // de son adulte (US-58). Un lien qui le viserait ne vaut rien.
  if (isLinked(user)) {
    return { error: 'not_found' };
  }
  const now = new Date();
  const friendId = user.signup_friend_id;
  await link.update({ used_at: now });
  await user.update({ last_login_at: now, signup_friend_id: null });
  // l'adresse est prouvée : l'ami du lien d'inscription le devient
  if (friendId !== null) {
    await addFriend(user, await User.find(friendId));
  }
  return { user };
};

export const loginWithToken = async (token: string): Promise<LoginResult> => {
  const link = await LoginLink.where({ token_hash: sha256(token) }).first();
  if (!link) {
    return { error: 'not_found' };
  }
  if (link.used_at) {
    return { error: 'used' };
  }
  if (isExpired(link)) {
    return { error: 'expired' };
  }
  return useLink(link);
};

// Le code vaut pour le dernier lien envoyé ; 5 codes faux et ce lien ne marche plus
export const loginWithCode = async (email: string, code: string): Promise<LoginResult> => {
  const user = await findUserByEmail(email);
  const link =
    user && (await LoginLink.where({ user_id: user.id, used_at: null }).order('id desc').first());
  if (!link) {
    return { error: 'wrong_code' };
  }
  if (isExpired(link)) {
    return { error: 'expired' };
  }
  if (!sameHash(link.code_hash, sha256(code))) {
    const attempts = link.code_attempts + 1;
    await link.update({ code_attempts: attempts });
    return { error: attempts >= MAX_CODE_ATTEMPTS ? 'expired' : 'wrong_code' };
  }
  return useLink(link);
};

// Les jours valent à partir d'aujourd'hui : la série passée garde les anciens
export const completeOnboarding = async (
  student: Instance<UserRow>,
  input: { avatar: string; days: Weekday[] },
) => {
  await saveDays(student.id, input.days);
  return student.update({ avatar: input.avatar, onboarded_at: student.onboarded_at ?? new Date() });
};

// Le réglage des jours n'ajoute une ligne que s'il change : la série passée garde les anciens
const saveDays = async (studentId: number, days: Weekday[]) => {
  const since = parisToday();
  const current = await currentDays(studentId);
  if (current && current.join() === days.join()) {
    return;
  }
  const schedule = await StudySchedule.where({ student_id: studentId, since }).first();
  if (schedule) {
    await schedule.update({ days });
  } else {
    await StudySchedule.create({ student_id: studentId, days, since });
  }
};

export const currentDays = async (studentId: number) =>
  (await StudySchedule.where({ student_id: studentId }).order('since desc').first())?.days ?? null;

export const saveSettings = async (
  student: Instance<UserRow>,
  input: {
    firstName: string;
    avatar: string;
    days: Weekday[];
  },
) => {
  await saveDays(student.id, input.days);
  return student.update({
    first_name: input.firstName,
    avatar: input.avatar,
  });
};

export type EmailChangeRequest = { ok: true } | { error: 'same' | 'taken' | 'linked' };

// La nouvelle adresse reçoit un lien ; l'ancienne reste en place jusqu'à la confirmation
export const requestEmailChange = async (
  user: UserRow,
  email: string,
): Promise<EmailChangeRequest> => {
  // Poser une adresse sur un compte rattaché l'affranchirait de son adulte :
  // ça ne se décide pas depuis le compte lui-même (US-58).
  if (isLinked(user)) {
    return { error: 'linked' };
  }
  if (email === user.email) {
    return { error: 'same' };
  }
  if (await findUserByEmail(email)) {
    return { error: 'taken' };
  }
  const token = randomToken();
  await EmailChange.create({
    user_id: user.id,
    new_email: email,
    token_hash: sha256(token),
    expires_at: new Date(Date.now() + EMAIL_CHANGE_TTL),
  });
  await sendMail({
    template: 'email-change',
    to: email,
    subject:
      user.role === 'follower'
        ? 'Confirmez votre nouvelle adresse sur Nitroz'
        : 'Confirme ta nouvelle adresse sur Nitroz',
    data: {
      firstName: user.first_name,
      formal: user.role === 'follower',
      link: appUrl(`/compte/adresse/${token}`),
    },
  });
  return { ok: true };
};

export type EmailChangeResult =
  | { user: UserRow }
  | { error: 'not_found' | 'expired' | 'used' | 'taken' };

// Le lien prouve que la nouvelle adresse est la sienne : il connecte aussi
export const confirmEmailChange = async (token: string): Promise<EmailChangeResult> => {
  const change = await EmailChange.where({ token_hash: sha256(token) }).first();
  const user = change && (await User.find(change.user_id));
  if (!change || !user) {
    return { error: 'not_found' };
  }
  if (change.used_at) {
    return { error: 'used' };
  }
  if (change.expires_at.getTime() < Date.now()) {
    return { error: 'expired' };
  }
  const other = await findUserByEmail(change.new_email);
  if (other && other.id !== user.id) {
    return { error: 'taken' };
  }
  const now = new Date();
  await change.update({ used_at: now });
  await Follower.where({ user_id: user.id }).update({ email: change.new_email });
  return { user: await user.update({ email: change.new_email, last_login_at: now }) };
};

// Les clés étrangères font le reste : un élève emporte tout, un adulte ne suit plus personne.
// Les adultes qui suivaient l'élève sont prévenus
export const deleteAccount = async (user: Instance<UserRow>) => {
  const adults =
    user.role === 'student'
      ? await Follower.where({ student_id: user.id, status: 'accepted' }).list()
      : [];
  await user.delete();
  for (const adult of adults) {
    await sendMail({
      template: 'student-deleted',
      to: adult.email,
      subject: `${user.first_name} a supprimé son compte Nitroz`,
      data: { firstName: user.first_name },
    });
  }
};
