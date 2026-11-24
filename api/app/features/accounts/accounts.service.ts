import type { Instance } from '@igojs/db';

import Follower from '../../models/Follower';
import LoginLink from '../../models/LoginLink';
import StudySchedule from '../../models/StudySchedule';
import type { Weekday } from '../../models/StudySchedule';
import User from '../../models/User';
import type { UserRow } from '../../models/User';
import { parisToday } from '../../shared/dates';
import { appUrl, sendMail } from '../../shared/mail';
import { randomCode, randomToken, sameHash, sha256 } from '../../shared/tokens';

const LOGIN_LINK_TTL = 15 * 60 * 1000;
const INVITATION_TTL = 7 * 24 * 60 * 60 * 1000;
export const MAX_CODE_ATTEMPTS = 5;

export const findUserByEmail = (email: string) => User.where({ email }).first();

// Un lien et son code, envoyés ensemble ; seules leurs empreintes sont gardées
export const sendLoginLink = async (user: UserRow) => {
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
    subject: `Ton lien pour te connecter à Nitroz : ${code}`,
    data: { firstName: user.first_name, link: appUrl(`/connexion/lien/${token}`), code },
  });
};

export type SignUpResult = { ok: true } | { conflict: 'email' | 'parentEmail' };

export const signUpStudent = async (input: {
  firstName: string;
  email: string;
  parentEmail: string;
  track: string;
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

  const student = await User.create({
    role: 'student',
    email: input.email,
    first_name: input.firstName,
    track: input.track,
    sounds: true,
    reduced_motion: false,
  });

  // Le parent est prévenu ; son accord n'est pas attendu pour commencer
  const token = randomToken();
  await Follower.create({
    student_id: student.id,
    email: input.parentEmail,
    invited_as: 'parent',
    consent: true,
    status: 'invited',
    invited_by: student.id,
    token_hash: sha256(token),
    expires_at: new Date(Date.now() + INVITATION_TTL),
  });
  await sendMail({
    template: 'parent-notice',
    to: input.parentEmail,
    subject: `${input.firstName} a créé son compte pour réviser sa 3ème`,
    data: { firstName: input.firstName, link: appUrl(`/invitation/${token}`) },
  });

  await sendLoginLink(student);
  return { ok: true };
};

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
  const now = new Date();
  await link.update({ used_at: now });
  await user.update({ last_login_at: now });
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
  const since = parisToday();
  const schedule = await StudySchedule.where({ student_id: student.id, since }).first();
  if (schedule) {
    await schedule.update({ days: input.days });
  } else {
    await StudySchedule.create({ student_id: student.id, days: input.days, since });
  }
  return student.update({ avatar: input.avatar, onboarded_at: student.onboarded_at ?? new Date() });
};
