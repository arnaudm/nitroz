import type { Instance } from '@igojs/db';

import Follower from '../../models/Follower';
import type { Access, FollowerRow } from '../../models/Follower';
import User from '../../models/User';
import type { UserRow } from '../../models/User';
import { appUrl, sendMail } from '../../shared/mail';
import { randomToken, sha256 } from '../../shared/tokens';
import {
  INVITATION_TTL,
  findUserByEmail,
  programmeOf,
  saClasse,
} from '../accounts/accounts.service';
import { accessTo, followedStudents } from '../family/family.service';

// Qui gère les adultes qui suivent un élève : l'élève lui-même, ou un adulte en suivi complet
export const canManage = async (user: UserRow, studentId: number) =>
  user.role === 'student' ? user.id === studentId : (await accessTo(user.id, studentId)) === 'full';

// Les élèves dont le compte gère la famille : lui-même, ou ceux qu'il suit en complet
export const managedStudents = async (user: UserRow) => {
  if (user.role === 'student') {
    return [user];
  }
  return (await followedStudents(user)).filter((f) => f.access === 'full').map((f) => f.student);
};

export const listOf = (studentId: number) =>
  Follower.where('student_id = ? AND status != ?', [studentId, 'removed']).order('id').list();

// Le prénom de l'adulte n'est pas connu : son adresse le désigne
const send = async (follower: FollowerRow, student: UserRow, inviter: UserRow, token: string) =>
  sendMail({
    template: 'invitation',
    to: follower.email,
    subject:
      inviter.id === student.id
        ? `${student.first_name} vous invite à suivre ses révisions sur Nitroz`
        : `Une invitation à suivre les révisions de ${student.first_name} sur Nitroz`,
    data: {
      firstName: student.first_name,
      saClasse: saClasse(programmeOf(student.track)),
      byStudent: inviter.id === student.id,
      encouragement: follower.access === 'encouragement',
      link: appUrl(`/invitation/${token}`),
    },
  });

// Au plus 10 adresses invitées par jour et par compte, et un renvoi par heure et par adresse :
// une invitation part de notre domaine vers une adresse que personne n'a vérifiée
export const MAX_INVITATIONS_PER_DAY = 10;
const HOUR = 60 * 60 * 1000;

// Chaque envoi repousse l'expiration à 7 jours : elle date le dernier envoi
const sentSince = (since: number) => new Date(since + INVITATION_TTL);

export type InviteResult =
  | { follower: FollowerRow }
  | { error: 'student_email' | 'already_following' | 'own_email' | 'quota' };

export const invite = async (
  inviter: UserRow,
  student: UserRow,
  input: { email: string; access: Access },
): Promise<InviteResult> => {
  if (input.email === student.email || input.email === inviter.email) {
    return { error: 'own_email' };
  }
  // une personne, un rôle : un compte élève ne suit personne
  if ((await findUserByEmail(input.email))?.role === 'student') {
    return { error: 'student_email' };
  }
  const sentToday = await Follower.where('invited_by = ? AND expires_at > ?', [
    inviter.id,
    sentSince(Date.now() - 24 * HOUR),
  ]).count();
  if (sentToday >= MAX_INVITATIONS_PER_DAY) {
    return { error: 'quota' };
  }
  const token = randomToken();
  const values = {
    access: input.access,
    status: 'invited' as const,
    user_id: null,
    invited_by: inviter.id,
    token_hash: sha256(token),
    expires_at: new Date(Date.now() + INVITATION_TTL),
    accepted_at: null,
  };
  const existing = await Follower.where({ student_id: student.id, email: input.email }).first();
  if (existing && existing.status !== 'removed') {
    return { error: 'already_following' };
  }
  const follower = existing
    ? await existing.update({ ...values, consent: false })
    : await Follower.create({ student_id: student.id, email: input.email, ...values });
  await send(follower, student, inviter, token);
  return { follower };
};

// Renvoyée il y a moins d'une heure : on attend
export const sentRecently = (follower: FollowerRow) =>
  !!follower.expires_at && follower.expires_at > sentSince(Date.now() - HOUR);

// Une invitation en attente repart avec un nouveau lien, valable 7 jours
export const resend = async (follower: Instance<FollowerRow>, inviter: UserRow) => {
  const student = (await User.find(follower.student_id))!;
  const token = randomToken();
  await follower.update({
    token_hash: sha256(token),
    expires_at: new Date(Date.now() + INVITATION_TTL),
  });
  await send(follower, student, inviter, token);
};

// Retirer une personne ou annuler une invitation : elle ne voit plus rien dès sa page suivante
export const remove = (follower: Instance<FollowerRow>) =>
  follower.update({ status: 'removed', token_hash: null, expires_at: null });

export const changeAccess = (follower: Instance<FollowerRow>, access: Access) =>
  follower.update({ access });
