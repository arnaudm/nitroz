// Reflète api/app/features/family/family.dto.ts
import type { Access } from '@/features/invitations/types';

export type { Access };
import type { ExpectedAnswer, Question } from '@/features/study-sessions/types';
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
  // la borne : l'examen, ou la fin de l'année pour une classe sans examen
  until: 'exam' | 'end';
}

export interface FullView {
  trajectory: Trajectory | null;
  sessionsTotal: number;
  reward: { label: string; sessionsLeft: number } | null;
  rewardsToGive: { label: string }[];
  blocked: { chapter: ChapterRef; kind: Kind; score: number | null }[];
  // mis de côté (US-62) : la date de retour est une estimation, au rythme de l'élève
  setAside: { chapter: ChapterRef; back: string }[];
  // le prénom de ses amis sur Nitroz (US-53)
  friends: string[];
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
  // les bilans d'entrée passés et ce qu'ils ont mis en tête du parcours (US-59)
  placements: {
    subject: string;
    subjectName: string;
    date: string;
    raised: { chapter: ChapterRef; said: string }[];
  }[];
}

export interface FamilyStudent {
  id: number;
  firstName: string | null;
  avatar: string | null;
  access: Access;
  // un compte rattaché (US-58) : son adulte peut entrer dans son espace
  linked: boolean;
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

// Reflète api/app/features/followers/followers.dto.ts
export interface FollowerView {
  id: number;
  email: string;
  access: Access;
  status: 'invited' | 'accepted';
  // le parent prévenu à l'inscription : toujours en suivi complet, ni retiré ni changé
  consent: boolean;
  expired: boolean;
}

export interface StudentFollowers {
  student: { id: number; firstName: string | null };
  followers: FollowerView[];
}

export interface FollowerList {
  students: StudentFollowers[];
}

export interface NewInvitation {
  studentId?: number;
  email: string;
  access: Access;
}

// Ce que chaque niveau permet de voir ; `you` : l'élève parle de lui
export const ACCESS_LABELS: Record<Access, { label: string; sees: (you: boolean) => string }> = {
  full: {
    label: 'Suivi complet',
    sees: (you) =>
      you
        ? 'Tout, comme un parent : tes séances, tes réponses et tes notes. Peut prévoir une récompense.'
        : 'Tout, comme un parent : séances, réponses et notes. Peut prévoir une récompense.',
  },
  encouragement: {
    label: 'Encouragement',
    sees: (you) =>
      you
        ? 'Ta semaine, ta série, tes chapitres et leurs étoiles, les cours, les feuilles et les corrigés.'
        : 'Sa semaine, sa série, ses chapitres et leurs étoiles, les cours, les feuilles et les corrigés.',
  },
};

// Un chapitre commencé, lu par un adulte : reflète AdultChapter dans family.dto.ts
export interface AdultChapter {
  student: { id: number; firstName: string | null };
  chapter: ChapterRef;
  stars: number;
  lessonHtml: string | null;
  pdfs: { label: string; url: string }[];
  worksheets: {
    number: number;
    done: boolean;
    // la feuille corrigée d'une feuille faite (US-48), sans réponse de l'élève
    answerKey: AdultAnswerKey | null;
    answerKeyPdf: string | null;
  }[];
}

export interface AdultAnswerKey {
  html: string;
  questions: Question[];
  calculator: boolean | null;
  expected: Record<string, ExpectedAnswer>;
}

// Le détail des essais, pour le suivi complet : reflète StudentDetail dans family.dto.ts
export interface DetailAnswer {
  ref: string;
  label: string;
  value: string | number[] | null;
  correct: boolean | null;
  gradedBy: 'rule' | 'ai' | 'carried_over' | null;
  feedback: string | null;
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

// Ajouter un enfant (US-58) : ni adresse, ni mot de passe
export interface NewChild {
  firstName: string;
  // absente tant que la classe n'est pas choisie : le serveur la demande
  track?: string;
  avatar?: string;
}

export interface Child {
  id: number;
  firstName: string | null;
  avatar: string | null;
}
