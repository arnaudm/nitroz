import type { Instance } from '@igojs/db';

import ChapterProgress from '../../models/ChapterProgress';
import Follower from '../../models/Follower';
import StudySession from '../../models/StudySession';
import User from '../../models/User';
import type { UserRow } from '../../models/User';
import { isAdmin } from '../../shared/admin';
import { sendMail } from '../../shared/mail';
import { randomToken, sha256 } from '../../shared/tokens';
import {
  INVITATION_TTL,
  deleteAccount,
  programmeOf,
  requestEmailChange,
  sendLoginLink,
  sendParentNotice,
} from '../accounts/accounts.service';
import { getTrack } from '../tracks/tracks.service';
import type { AccountDetail, AccountRow } from './admin.dto';

const MAX_RESULTS = 20;

const lastVisit = (user: UserRow) => user.last_seen_at ?? user.last_login_at;

const rowOf = (user: UserRow): AccountRow => ({
  id: user.id,
  email: user.email,
  firstName: user.first_name,
  role: user.role,
  programme: user.track ? programmeOf(user.track) : null,
  createdAt: user.created_at.toISOString(),
  lastSeenAt: lastVisit(user)?.toISOString() ?? null,
});

// Par adresse ou par prénom, les plus récents d'abord
export const search = async (q: string) => {
  const like = `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
  const users = await User.where('email LIKE ? OR first_name LIKE ?', [like, like])
    .order('created_at desc')
    .limit(MAX_RESULTS)
    .list();
  return users.map(rowOf);
};

// La fiche d'un compte : de quoi dépanner, ni réponse, ni rédaction, ni « pas compris »
export const detail = async (user: UserRow): Promise<AccountDetail> => {
  if (user.role === 'follower') {
    const follows = await Follower.where({ user_id: user.id, status: 'accepted' }).list();
    const students = await Promise.all(
      follows.map(async (f) => ({ follow: f, student: await User.find(f.student_id) })),
    );
    return {
      ...rowOf(user),
      students: students.flatMap(({ follow, student }) =>
        student ? [{ id: student.id, firstName: student.first_name, access: follow.access }] : [],
      ),
      student: null,
    };
  }
  const [followers, ongoing, finished, progress] = await Promise.all([
    Follower.where('student_id = ? AND status != ?', [user.id, 'removed']).order('id').list(),
    StudySession.where({ student_id: user.id, finished_at: null, abandoned_at: null }).first(),
    StudySession.where('student_id = ? AND finished_at IS NOT NULL', [user.id]).count(),
    ChapterProgress.where({ student_id: user.id, track: user.track ?? '' }).list(),
  ]);
  const consent = followers.find((f) => f.consent);
  return {
    ...rowOf(user),
    students: [],
    student: {
      consent: user.parent_consent_at
        ? { givenAt: user.parent_consent_at.toISOString(), reminders: 0, pending: false }
        : { givenAt: null, reminders: consent?.reminders ?? 0, pending: !!consent },
      followers: followers.map((f) => ({
        email: f.email,
        access: f.access,
        status: f.status,
        consent: f.consent,
      })),
      ongoing: ongoing ? { chapter: ongoing.chapter, step: ongoing.step } : null,
      sessions: finished,
      stars: progress.reduce((n, p) => n + p.stars, 0),
    },
  };
};

export type ActionResult = { ok: true } | { error: string; status: number; detail?: string };

// Un compte rattaché n'a pas d'adresse à lui : la poser l'affranchirait de son adulte (US-58).
const EMAIL_CHANGE_PROBLEMS = {
  taken: {
    error: '/problems/email-taken',
    status: 409,
    detail: 'Cette adresse est déjà celle d’un autre compte.',
  },
  same: { error: '/problems/same-email', status: 409, detail: 'C’est déjà l’adresse du compte.' },
  linked: {
    error: '/problems/linked-account',
    status: 409,
    detail: 'Ce compte est rattaché à un adulte : son adresse se change depuis le compte adulte.',
  },
} as const;

// La nouvelle adresse confirme par le lien reçu, comme dans les réglages ; l'ancienne est prévenue
export const changeEmail = async (user: UserRow, email: string): Promise<ActionResult> => {
  if (isAdmin(user)) {
    return {
      error: '/problems/admin-account',
      status: 403,
      detail: 'Un administrateur change son adresse dans ses propres réglages.',
    };
  }
  const result = await requestEmailChange(user, email);
  if ('error' in result) {
    return EMAIL_CHANGE_PROBLEMS[result.error];
  }
  await sendMail({
    template: 'email-change-notice',
    to: user.email,
    subject: 'Votre adresse de connexion à Nitroz va changer',
    data: {},
  });
  return { ok: true };
};

export const loginLink = async (user: UserRow): Promise<ActionResult> => {
  if (!(await sendLoginLink(user))) {
    return {
      error: '/problems/login-links-quota',
      status: 429,
      detail: 'Déjà 5 liens envoyés à ce compte en 24 heures : aucun n’est parti.',
    };
  }
  return { ok: true };
};

// Le parent prévenu dont l'adresse est fausse : sa nouvelle adresse reçoit l'e-mail
// d'accord, avec un lien neuf, et les relances repartent de zéro
export const correctParentEmail = async (
  student: UserRow,
  email: string,
): Promise<ActionResult> => {
  const consent = await Follower.where({ student_id: student.id, consent: true }).first();
  if (
    student.role !== 'student' ||
    student.parent_consent_at ||
    !consent ||
    consent.status !== 'invited'
  ) {
    return {
      error: '/problems/consent-not-pending',
      status: 409,
      detail: 'L’accord du parent n’est pas en attente.',
    };
  }
  if (email === student.email) {
    return {
      error: '/problems/same-email',
      status: 409,
      detail: 'C’est l’adresse de l’élève.',
    };
  }
  const taken = await Follower.where({ student_id: student.id, email }).first();
  if (taken && taken.id !== consent.id) {
    return {
      error: '/problems/already-following',
      status: 409,
      detail: 'Cette adresse suit déjà l’élève.',
    };
  }
  const token = randomToken();
  // les relances comptent leurs jours depuis `created_at` : elles repartent d'aujourd'hui
  await consent.update({
    email,
    reminders: 0,
    created_at: new Date(),
    token_hash: sha256(token),
    expires_at: new Date(Date.now() + INVITATION_TTL),
  });
  await sendParentNotice(email, student.first_name ?? '', programmeOf(student.track), token, false);
  return { ok: true };
};

// Une autre classe : la séance en cours s'arrête sans compter ; la progression de
// l'ancienne classe reste en base, rangée sous son parcours, et revient avec lui
export const changeTrack = async (
  student: Instance<UserRow>,
  track: string,
): Promise<ActionResult> => {
  if (student.role !== 'student') {
    return {
      error: '/problems/students-only',
      status: 409,
      detail: 'Ce compte n’est pas un élève.',
    };
  }
  if (!getTrack(track)?.open) {
    return {
      error: '/problems/track-closed',
      status: 400,
      detail: 'Cette classe n’est pas ouverte.',
    };
  }
  if (student.track === track) {
    return { error: '/problems/same-track', status: 409, detail: 'C’est déjà sa classe.' };
  }
  await StudySession.where({
    student_id: student.id,
    finished_at: null,
    abandoned_at: null,
  }).update({ abandoned_at: new Date() });
  await student.update({ track });
  return { ok: true };
};

// L'adresse retapée confirme ; l'effacement est celui de « Mon compte ».
// Un compte rattaché n'a pas d'adresse à retaper : il s'en va avec son adulte.
export const remove = async (user: Instance<UserRow>, email: string): Promise<ActionResult> => {
  if (!user.email || email.trim().toLowerCase() !== user.email.toLowerCase()) {
    return {
      error: '/problems/confirmation-mismatch',
      status: 400,
      detail: 'L’adresse ne correspond pas au compte.',
    };
  }
  await deleteAccount(user);
  return { ok: true };
};
