import type { StudySessionKind, StudySessionStep } from '../../models/StudySession';
import type { DayState } from './today.rules';
import type { getToday, SessionStatus, TodaySession } from './today.service';

export interface ChapterRef {
  code: string;
  title: string;
  subject: string;
  subjectName: string;
}

export interface Session {
  status: SessionStatus;
  kind: StudySessionKind;
  chapter: ChapterRef;
  stars: number;
  minutes: number;
  program: string[];
  exercises: { label: string; title: string }[];
  score: number | null;
  passed: boolean | null;
  step: StudySessionStep | null;
}

export interface Today {
  firstName: string | null;
  date: string;
  week: { done: number; planned: number };
  sessions: Session[];
  streak: {
    days: number;
    missesLeft: number;
    savedYesterday: boolean;
    week: { date: string; state: DayState; today: boolean }[];
  };
  reward: { label: string; sessionsLeft: number } | null;
}

const serializeSession = (s: TodaySession): Session => ({
  status: s.status,
  kind: s.kind,
  chapter: {
    code: s.content.code,
    title: s.content.title,
    subject: s.content.subject,
    subjectName: s.content.subjectName,
  },
  stars: s.stars,
  minutes: s.minutes,
  program: s.content.program,
  exercises: s.content.worksheets[s.kind === 'worksheet2' ? 2 : 1]?.exercises ?? [],
  score: s.score,
  passed: s.passed,
  step: s.step,
});

export const serialize = (
  firstName: string | null,
  today: Awaited<ReturnType<typeof getToday>>,
): Today => ({
  firstName,
  date: today.today,
  week: today.week,
  sessions: today.sessions.map(serializeSession),
  streak: {
    days: today.streak.days,
    missesLeft: today.streak.missesLeft,
    savedYesterday: today.streak.savedYesterday,
    week: today.streak.week.map((d) => ({ date: d.day, state: d.state, today: d.today })),
  },
  reward: today.reward,
});
