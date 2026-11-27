// Reflète api/app/features/family/family.dto.ts
import type { Access } from '@/features/invitations/types';

export type { Access };
import type { DayState, Kind, Session } from '@/features/today/types';

type ChapterRef = Session['chapter'];

export interface Trajectory {
  start: string;
  exam: string;
  today: string;
  total: number;
  started: number;
  target: number;
  projection: number;
  // positif : en avance sur la cible
  gap: number;
  firstStarts: string[];
}

export interface FullView {
  trajectory: Trajectory | null;
  sessionsTotal: number;
  reward: { label: string; sessionsLeft: number } | null;
  rewardsToGive: { label: string }[];
  blocked: { chapter: ChapterRef; kind: Kind; score: number | null }[];
  confusions: {
    id: number;
    chapter: ChapterRef;
    label: string;
    level: number;
    date: string;
    seen: boolean;
  }[];
  recent: {
    id: number;
    chapter: ChapterRef;
    kind: Kind;
    date: string;
    score: number | null;
    passed: boolean | null;
  }[];
}

export interface FamilyStudent {
  id: number;
  firstName: string | null;
  avatar: string | null;
  access: Access;
  track: { name: string; exam: string } | null;
  week: { done: number; planned: number };
  streak: {
    days: number;
    missesLeft: number;
    week: { date: string; state: DayState; today: boolean }[];
  };
  chaptersStarted: number;
  stars: number;
  chapters: { chapter: ChapterRef; stars: number }[];
  weekSessions: { id: number; chapter: ChapterRef; date: string }[];
  // ce que voit le suivi complet ; null en encouragement
  full: FullView | null;
}

export interface Family {
  date: string;
  students: FamilyStudent[];
}

// Reflète api/app/features/rewards/rewards.dto.ts
export interface Reward {
  id: number;
  label: string;
  atSession: number;
  sessionsLeft: number;
  reachedAt: string | null;
  given: boolean;
}

export interface StudentRewards {
  student: { id: number; firstName: string | null };
  sessionsDone: number;
  upcoming: Reward[];
  reached: Reward[];
}

export interface RewardList {
  students: StudentRewards[];
}

export interface NewReward {
  studentId: number;
  label: string;
  sessions: number;
}

export const REWARD_IDEAS = [
  'Choisir le film du soir',
  '30 min d’écran en plus',
  'Choisir le repas',
  'Une sortie au choix',
];

export const REWARD_STEPS = [5, 10, 15, 20, 30, 40];

// Le détail des essais, pour le suivi complet : reflète StudentDetail dans family.dto.ts
export interface DetailAnswer {
  ref: string;
  label: string;
  value: string | number[] | null;
  correct: boolean | null;
  gradedBy: 'rule' | 'ai' | 'carried_over' | null;
  aiFeedback: string | null;
}

export interface DetailSession {
  id: number;
  kind: Kind;
  worksheet: number;
  date: string;
  finished: boolean;
  attempts: {
    number: number;
    score: number | null;
    passed: boolean | null;
    answers: DetailAnswer[];
  }[];
}

export interface DetailChapter {
  chapter: ChapterRef;
  available: boolean;
  started: boolean;
  stars: number;
  sessions: DetailSession[];
}

export interface StudentDetail {
  student: { id: number; firstName: string | null };
  subjects: { code: string; name: string; stars: number; chapters: DetailChapter[] }[];
}
