import { logger } from '@igojs/server';

import Follower from '../../models/Follower';
import Reward from '../../models/Reward';
import type { RewardRow } from '../../models/Reward';
import StudySession from '../../models/StudySession';
import type { StudySessionRow } from '../../models/StudySession';
import User from '../../models/User';
import type { UserRow } from '../../models/User';
import { appUrl, sendMail } from '../../shared/mail';
import { followedStudents } from '../family/family.service';

export const SESSION_STEPS = [5, 10, 15, 20, 30, 40] as const;

// Les séances terminées depuis l'inscription : c'est ce que compte une récompense
export const sessionsDone = (studentId: number) =>
  StudySession.where('student_id = ? AND finished_at IS NOT NULL', [studentId]).count();

export const rewardsOf = async (student: UserRow) => {
  const [done, rewards] = await Promise.all([
    sessionsDone(student.id),
    Reward.where({ student_id: student.id }).order('at_session').list(),
  ]);
  return { student, done, rewards };
};

// Les récompenses des élèves que l'adulte suit en suivi complet
export const listFor = async (adult: UserRow) => {
  const followed = await followedStudents(adult);
  return Promise.all(followed.filter((f) => f.access === 'full').map((f) => rewardsOf(f.student)));
};

export const create = async (
  adult: UserRow,
  studentId: number,
  input: { label: string; sessions: number },
) =>
  Reward.create({
    student_id: studentId,
    label: input.label,
    at_session: (await sessionsDone(studentId)) + input.sessions,
    created_by: adult.id,
  });

// Au bilan : les récompenses que cette séance atteint, une seule fois chacune
export const reachRewards = async (session: StudySessionRow) => {
  const done = await sessionsDone(session.student_id);
  const reached = await Reward.where('student_id = ? AND reached_at IS NULL AND at_session <= ?', [
    session.student_id,
    done,
  ]).list();
  if (reached.length === 0) {
    return [];
  }
  const now = new Date();
  for (const reward of reached) {
    await reward.update({ reached_at: now, reached_session_id: session.id });
  }
  await notifyAdults(session.student_id, reached);
  return reached;
};

// Les adultes en suivi complet sont prévenus par e-mail
const notifyAdults = async (studentId: number, reached: RewardRow[]) => {
  const student = await User.find(studentId);
  const links = await Follower.where({
    student_id: studentId,
    status: 'accepted',
    access: 'full',
  }).list();
  const adults: UserRow[] = [];
  for (const link of links) {
    const adult = link.user_id ? await User.find(link.user_id) : null;
    if (adult) {
      adults.push(adult);
    }
  }
  const name = student?.first_name ?? '';
  for (const reward of reached) {
    for (const adult of adults) {
      await sendMail({
        template: 'reward-reached',
        to: adult.email,
        subject: `${name} a atteint sa récompense : ${reward.label}`,
        data: { firstName: name, label: reward.label, link: appUrl('/famille/recompenses') },
      });
    }
  }
  logger.info('rewards reached', { student_id: studentId, count: reached.length });
};
