import Reward from '../../models/Reward';
import StudySession from '../../models/StudySession';
import type { StudySessionRow } from '../../models/StudySession';
import type { UserRow } from '../../models/User';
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
  return reached;
};
