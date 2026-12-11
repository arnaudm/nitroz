import { z } from 'zod';

import type { Access } from '../../models/Follower';
import { CHAPTER_CODE } from '../../shared/chapter-codes';
import { AVATARS, isLinked } from '../../models/User';
import type { UserRow } from '../../models/User';
import type { StudySessionKind } from '../../models/StudySession';
import type { QuestionView } from '../study-sessions/study-sessions.dto';
import type { ExpectedAnswer } from '../tracks/corrected-sheet';
import type { ChapterRef } from '../today/today.dto';
import type { DayState } from '../today/today.rules';
import type { getFamily } from './family.service';

export const ConfusionParams = z.object({
  id: z.coerce.number().int().positive(),
});

export const StudentParams = z.object({
  id: z.coerce.number().int().positive(),
});

export interface DetailAnswer {
  ref: string;
  label: string;
  // le texte saisi, ou les rangs des cases cochées
  value: string | number[] | null;
  correct: boolean | null;
  gradedBy: 'rule' | 'ai' | 'carried_over' | null;
  feedback: string | null;
}

export interface StudentDetail {
  student: { id: number; firstName: string | null };
  subjects: {
    code: string;
    name: string;
    stars: number;
    chapters: {
      chapter: ChapterRef;
      available: boolean;
      started: boolean;
      stars: number;
      sessions: {
        id: number;
        kind: StudySessionKind;
        worksheet: number;
        date: string;
        finished: boolean;
        attempts: {
          number: number;
          score: number | null;
          passed: boolean | null;
          answers: DetailAnswer[];
        }[];
      }[];
    }[];
  }[];
}

export const ChapterParams = z.object({
  id: z.coerce.number().int().positive(),
  code: z.string().regex(CHAPTER_CODE),
});

export const AnswerKeyParams = ChapterParams.extend({
  worksheet: z.coerce.number().pipe(z.union([z.literal(1), z.literal(2)])),
});

export interface AdultAnswerKey {
  html: string;
  questions: QuestionView[];
  calculator: boolean | null;
  expected: Record<string, ExpectedAnswer>;
}

// Un chapitre commencé, lu par un adulte : le cours, les feuilles, les corrigés des feuilles faites
export interface AdultChapter {
  student: { id: number; firstName: string | null };
  chapter: ChapterRef;
  stars: number;
  lessonHtml: string | null;
  pdfs: { label: string; url: string }[];
  worksheets: {
    number: number;
    done: boolean;
    // la feuille corrigée (US-48) d'une feuille faite : les réponses attendues dans les
    // champs, l'explication sous chaque exercice, « Pour le parent » en fin de feuille
    answerKey: AdultAnswerKey | null;
    answerKeyPdf: string | null;
  }[];
}

// Ce que voit un adulte en suivi complet, en plus de l'encouragement
export interface Trajectory {
  start: string;
  exam: string;
  today: string;
  total: number;
  started: number;
  target: number;
  projection: number;
  gap: number;
  firstStarts: string[];
  // la borne : l'examen, ou la fin de l'année pour une classe sans examen
  until: 'exam' | 'end';
}

export interface FullView {
  // jusqu'à l'examen du parcours, ou la fin de l'année ; null sans l'une ni l'autre
  trajectory: Trajectory | null;
  sessionsTotal: number;
  reward: { label: string; sessionsLeft: number } | null;
  rewardsToGive: { label: string }[];
  blocked: { chapter: ChapterRef; kind: StudySessionKind; score: number | null }[];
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
    kind: StudySessionKind;
    date: string;
    score: number | null;
    passed: boolean | null;
  }[];
  // les bilans d'entrée passés et ce qu'ils ont mis en tête du parcours (US-59) :
  // ce que le bilan a changé, jamais un temps ni une note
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
  // un compte rattaché (US-58) : l'adulte qui le porte peut entrer dans son espace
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
  full: FullView | null;
}

export interface Family {
  date: string;
  students: FamilyStudent[];
}

export const serialize = (family: Awaited<ReturnType<typeof getFamily>>): Family => ({
  date: family.today,
  students: family.students.map((o) => ({
    id: o.student.id,
    firstName: o.student.first_name,
    avatar: o.student.avatar,
    access: o.access,
    linked: isLinked(o.student),
    track: o.track,
    week: o.week,
    streak: {
      days: o.streak.days,
      missesLeft: o.streak.missesLeft,
      week: o.streak.week.map((d) => ({ date: d.day, state: d.state, today: d.today })),
    },
    chaptersStarted: o.chaptersStarted,
    stars: o.stars,
    chapters: o.chapters,
    weekSessions: o.weekSessions,
    full: o.full && {
      trajectory: o.full.trajectory,
      sessionsTotal: o.full.sessionsTotal,
      reward: o.full.reward,
      rewardsToGive: o.full.rewardsToGive,
      blocked: o.full.blocked,
      setAside: o.full.setAside,
      friends: o.full.friends,
      confusions: o.full.confusions.map((c) => ({ ...c, date: c.date.toISOString() })),
      recent: o.full.recent.map(({ day, ...s }) => ({ ...s, date: day })),
      placements: o.full.placements.map((p) => ({
        subject: p.subject,
        subjectName: p.subjectName,
        date: p.at.toISOString(),
        raised: p.raised.map((r) => ({ chapter: r.chapter, said: r.said })),
      })),
    },
  })),
});

// Ajouter un enfant (US-58) : ni adresse, ni mot de passe, rien à envoyer.
// Les messages s'adressent à l'adulte, qui est vouvoyé.
export const CreateChild = z.object({
  firstName: z
    .string()
    .trim()
    .min(1, { error: 'Indiquez son prénom.' })
    .max(80, { error: 'Ce prénom est trop long.' }),
  track: z.string({ error: 'Choisissez sa classe.' }).min(1, 'Choisissez sa classe.'),
  avatar: z.enum(AVATARS, { error: 'Choisissez son avatar.' }),
});

export const ChildParams = z.object({
  id: z.coerce.number().int().positive(),
});

// L'enfant qui vient d'être créé : de quoi arriver sur son espace
export interface Child {
  id: number;
  firstName: string | null;
  avatar: string | null;
}

export const serializeChild = (child: UserRow): Child => ({
  id: child.id,
  firstName: child.first_name,
  avatar: child.avatar,
});
