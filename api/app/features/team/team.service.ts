import StudySchedule from '../../models/StudySchedule';
import StudySession from '../../models/StudySession';
import type { UserRow } from '../../models/User';
import { addDays, mondayOf, parisTodayYmd, toYmd } from '../../shared/dates';
import type { Ymd } from '../../shared/dates';
import { friendsOf } from '../friends/friends.service';
import * as rules from '../today/today.rules';

export interface TeamCard {
  // l'amitié ; null pour ma propre carte
  id: number | null;
  firstName: string;
  avatar: string | null;
  sessions: number;
  // les jours de la semaine, du lundi au dimanche : au moins une séance terminée
  days: boolean[];
  // la série, seulement à partir de 2 jours
  streak: number | null;
}

// La semaine de chacun, par les règles qu'il voit chez lui : ce qu'il a fait, rien d'autre
const weekOf = async (studentIds: number[], today: Ymd) => {
  const [schedules, sessions] = await Promise.all([
    StudySchedule.where({ student_id: studentIds }).list(),
    StudySession.where({ student_id: studentIds }).list(),
  ]);
  const monday = mondayOf(today);
  return (studentId: number) => {
    const schedule = schedules
      .filter((s) => s.student_id === studentId)
      .map((s) => ({ since: toYmd(s.since), days: s.days }));
    const finishedDays = sessions
      .filter((s) => s.student_id === studentId && s.finished_at && s.day)
      .map((s) => toYmd(s.day!));
    const filled = new Set(finishedDays);
    const streak = rules.streak(today, schedule, finishedDays).days;
    return {
      sessions: rules.weekProgress(today, schedule, finishedDays).done,
      days: Array.from({ length: 7 }, (_, i) => filled.has(addDays(monday, i))),
      streak: streak >= 2 ? streak : null,
    };
  };
};

// Ma carte, puis celles de mes amis par ordre alphabétique du prénom
export const teamOf = async (student: UserRow, now = new Date()) => {
  const today = parisTodayYmd(now);
  const friends = await friendsOf(student.id);
  const week = await weekOf([student.id, ...friends.map((f) => f.userId)], today);
  const cards: TeamCard[] = [
    { id: null, firstName: student.first_name ?? '', avatar: student.avatar, ...week(student.id) },
    ...friends.map((f) => ({
      id: f.id,
      firstName: f.firstName,
      avatar: f.avatar,
      ...week(f.userId),
    })),
  ];
  return { today, cards };
};
