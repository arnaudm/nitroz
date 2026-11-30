import type { Instance } from '@igojs/db';
import { logger } from '@igojs/server';

import Follower from '../../models/Follower';
import type { FollowerRow } from '../../models/Follower';
import User from '../../models/User';
import type { UserRow } from '../../models/User';
import { randomToken, sha256 } from '../../shared/tokens';
import {
  INVITATION_TTL,
  findUserByEmail,
  programmeOf,
  sendParentNotice,
} from '../accounts/accounts.service';
import type { Invitation } from './invitations.dto';

export type Lookup =
  | { follower: Instance<FollowerRow>; student: UserRow }
  | { error: 'not_found' | 'expired' | 'used' };

export const lookup = async (token: string): Promise<Lookup> => {
  const follower = await Follower.where({ token_hash: sha256(token) }).first();
  const student = follower && (await User.find(follower.student_id));
  if (!follower || !student || follower.status === 'removed') {
    return { error: 'not_found' };
  }
  if (follower.status === 'accepted') {
    return { error: 'used' };
  }
  if (!follower.expires_at || follower.expires_at.getTime() < Date.now()) {
    return { error: 'expired' };
  }
  return { follower, student };
};

export const describe = (follower: FollowerRow, student: UserRow): Invitation => ({
  student: {
    firstName: student.first_name ?? '',
    avatar: student.avatar,
    programme: programmeOf(student.track),
  },
  access: follower.access,
  consent: follower.consent,
  byStudent: follower.invited_by === null || follower.invited_by === student.id,
});

export type AcceptResult = { user: UserRow } | { conflict: true };

// Le compte adulte est créé à l'acceptation ; un adulte qui suit déjà un autre élève
// garde le sien. Une personne, un rôle : l'adresse d'un élève ne peut pas suivre
export const accept = async (
  follower: Instance<FollowerRow>,
  student: UserRow,
): Promise<AcceptResult> => {
  const existing = await findUserByEmail(follower.email);
  if (existing && existing.role !== 'follower') {
    return { conflict: true };
  }
  const now = new Date();
  const user = existing
    ? await existing.update({ last_login_at: now })
    : await User.create({ role: 'follower', email: follower.email, last_login_at: now });
  await follower.update({ user_id: user.id, status: 'accepted', accepted_at: now });
  if (follower.consent && !student.parent_consent_at) {
    await User.where({ id: student.id }).update({ parent_consent_at: now });
  }
  return { user };
};

// Le parent prévenu n'est pas d'accord : le compte de l'élève est supprimé, avec tout ce qu'il contient
export const refuse = async (student: UserRow) => {
  await User.delete(student.id);
  logger.info('student deleted by parent', { student_id: student.id });
};

const DAY = 24 * 60 * 60 * 1000;
// Au bout de 3 jours, puis de 10, sans réponse
export const REMINDER_DAYS = [3, 10];

// Les relances du parent prévenu ; le compte de l'élève reste ouvert quoi qu'il arrive
export const sendConsentReminders = async (now = new Date()) => {
  let sent = 0;
  for (const [reminders, days] of REMINDER_DAYS.entries()) {
    const due = await Follower.where(
      'consent = 1 AND status = ? AND reminders = ? AND created_at <= ?',
      ['invited', reminders, new Date(now.getTime() - days * DAY)],
    ).list();
    for (const follower of due) {
      const student = await User.find(follower.student_id);
      if (!student || student.parent_consent_at) {
        continue;
      }
      // chaque mail porte un nouveau lien : seule l'empreinte du jeton est gardée
      const token = randomToken();
      await follower.update({
        reminders: reminders + 1,
        token_hash: sha256(token),
        expires_at: new Date(now.getTime() + INVITATION_TTL),
      });
      await sendParentNotice(
        follower.email,
        student.first_name ?? '',
        programmeOf(student.track),
        token,
        true,
      );
      sent++;
    }
  }
  if (sent > 0) {
    logger.info('consent reminders sent', { count: sent });
  }
  return sent;
};
