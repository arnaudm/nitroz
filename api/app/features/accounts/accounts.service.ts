import Follower from '../../models/Follower';
import LoginLink from '../../models/LoginLink';
import User from '../../models/User';
import type { UserRow } from '../../models/User';
import { appUrl, sendMail } from '../../shared/mail';
import { randomCode, randomToken, sha256 } from '../../shared/tokens';

const LOGIN_LINK_TTL = 15 * 60 * 1000;
const INVITATION_TTL = 7 * 24 * 60 * 60 * 1000;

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
