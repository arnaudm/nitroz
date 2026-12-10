import type { Instance } from '@igojs/db';
import { logger } from '@igojs/server';

import EmailChange from '../../models/EmailChange';
import Follower from '../../models/Follower';
import LoginLink from '../../models/LoginLink';
import User from '../../models/User';
import type { UserRow } from '../../models/User';
import { appUrl, sendMail } from '../../shared/mail';

// Ne garder que les comptes et les données qui servent (US-37), toutes les heures :
// chaque étape note en base ce qu'elle a fait, la tâche peut tourner deux fois de suite.

const DAY = 24 * 60 * 60 * 1000;
export const INACTIVE_MONTHS = 6;
export const WARNING_DAYS = 30;
export const REMINDER_DAYS = 7;
export const NEVER_ACTIVATED_DAYS = 30;
const EXPIRED_LINK_DAYS = 1;
const EXPIRED_INVITATION_DAYS = 30;

const addDays = (date: Date, n: number) => new Date(date.getTime() + n * DAY);

const addMonths = (date: Date, n: number) => {
  const d = new Date(date);
  d.setMonth(d.getMonth() + n);
  return d;
};

const lastVisit = (user: UserRow) => user.last_seen_at ?? user.last_login_at ?? user.created_at;

// La date annoncée : 6 mois après la visite, jamais moins de 30 jours après le premier
// e-mail ni de 7 jours après le rappel, même si la tâche a pris du retard
export const deletionDate = (user: UserRow) =>
  new Date(
    Math.max(
      addMonths(lastVisit(user), INACTIVE_MONTHS).getTime(),
      user.deletion_warned_at ? addDays(user.deletion_warned_at, WARNING_DAYS).getTime() : 0,
      user.deletion_reminded_at ? addDays(user.deletion_reminded_at, REMINDER_DAYS).getTime() : 0,
    ),
  );

const monthsSince = (from: Date, now: Date) => {
  const months = (now.getFullYear() - from.getFullYear()) * 12 + now.getMonth() - from.getMonth();
  return now.getDate() < from.getDate() ? months - 1 : months;
};

const dayMonth = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'long',
  timeZone: 'Europe/Paris',
});

// À l'élève, et aux adultes qui le suivent en suivi complet
const sendWarning = async (student: UserRow, now: Date, reminder: boolean) => {
  const firstName = student.first_name ?? '';
  const data = {
    firstName,
    date: dayMonth.format(deletionDate(student)),
    months: monthsSince(lastVisit(student), now),
    reminder,
    link: appUrl('/connexion'),
  };
  const prefix = reminder ? 'Rappel : ' : '';
  await sendMail({
    template: 'inactivity-warning',
    to: student.email,
    subject: `${prefix}ton compte Nitroz sera supprimé le ${data.date}`,
    data,
  });
  const adults = await Follower.where({
    student_id: student.id,
    status: 'accepted',
    access: 'full',
  }).list();
  for (const adult of adults) {
    await sendMail({
      template: 'inactivity-warning',
      to: adult.email,
      subject: `${prefix}le compte Nitroz de ${firstName} sera supprimé le ${data.date}`,
      data: { ...data, formal: true },
    });
  }
};

const deleteUsers = async (users: Instance<UserRow>[], reason: string) => {
  for (const user of users) {
    await User.delete(user.id);
  }
  if (users.length > 0) {
    logger.info('accounts deleted', { reason, count: users.length });
  }
};

// Les élèves inactifs : un e-mail 30 jours avant, un rappel 7 jours avant, puis la suppression.
// Les comptes rattachés en sont exclus : ils n'ont pas d'adresse où être prévenus, et
// c'est la suppression de leur adulte qui les emporte (US-58).
const purgeInactiveStudents = async (now: Date) => {
  // un premier tri large en SQL (un mois dure au moins 28 jours), la date exacte se compare ensuite
  const inactive = await User.where(
    'role = ? AND linked_to IS NULL AND last_login_at IS NOT NULL AND deletion_warned_at IS NULL AND COALESCE(last_seen_at, last_login_at) <= ?',
    ['student', addDays(now, WARNING_DAYS - 28 * INACTIVE_MONTHS)],
  ).list();
  for (const student of inactive) {
    if (addDays(deletionDate(student), -WARNING_DAYS) <= now) {
      await sendWarning(await student.update({ deletion_warned_at: now }), now, false);
    }
  }

  const warned = await User.where(
    'role = ? AND deletion_warned_at IS NOT NULL AND deletion_reminded_at IS NULL',
    ['student'],
  ).list();
  for (const student of warned) {
    if (addDays(deletionDate(student), -REMINDER_DAYS) <= now) {
      await sendWarning(await student.update({ deletion_reminded_at: now }), now, true);
    }
  }

  const reminded = await User.where(
    'role = ? AND deletion_warned_at IS NOT NULL AND deletion_reminded_at IS NOT NULL',
    ['student'],
  ).list();
  await deleteUsers(
    reminded.filter((student) => deletionDate(student) <= now),
    'inactive',
  );
};

// Un élève qui n'a jamais cliqué son premier lien : 30 jours, sans autre e-mail.
// Un compte rattaché n'a pas de lien à cliquer : il ne relève pas de cette règle.
const purgeNeverActivated = async (now: Date) =>
  deleteUsers(
    await User.where(
      'role = ? AND linked_to IS NULL AND last_login_at IS NULL AND created_at <= ?',
      ['student', addDays(now, -NEVER_ACTIVATED_DAYS)],
    ).list(),
    'never_activated',
  );

// Un adulte qui ne suit personne, passé le délai de l'élève jamais activé. Depuis
// US-58 un parent s'inscrit avant de créer son enfant : sans ce délai son compte
// partait à la purge suivante, et le lien de son mail ne marchait plus. L'adulte dont
// l'élève s'en va attend donc lui aussi — il ne voit ni ne reçoit plus rien d'ici là.
const purgeLonelyAdults = async (now: Date) =>
  deleteUsers(
    await User.where(
      `role = ? AND created_at <= ?
       AND NOT EXISTS (SELECT 1 FROM followers WHERE followers.user_id = users.id AND followers.status = ?)`,
      ['follower', addDays(now, -NEVER_ACTIVATED_DAYS), 'accepted'],
    ).list(),
    'no_student',
  );

// Liens et changements d'adresse expirés ; invitations jamais acceptées. L'accord
// du parent prévenu reste attaché à l'élève tant que son compte existe.
const purgeExpired = async (now: Date) => {
  const linkLimit = addDays(now, -EXPIRED_LINK_DAYS);
  await LoginLink.where('expires_at < ?', [linkLimit]).delete();
  await EmailChange.where('expires_at < ?', [linkLimit]).delete();
  await Follower.where('status = ? AND consent = 0 AND expires_at < ?', [
    'invited',
    addDays(now, -EXPIRED_INVITATION_DAYS),
  ]).delete();
};

export const purgeAccounts = async (now = new Date()) => {
  await purgeInactiveStudents(now);
  await purgeNeverActivated(now);
  await purgeLonelyAdults(now);
  await purgeExpired(now);
};
