import { z } from 'zod';

import type { StudySessionKind } from '../../models/StudySession';
import { CHAPTER_CODE } from '../../shared/chapter-codes';
import type { ChapterContent } from '../tracks/chapters.service';
import type { chapterDetail, listChapters } from './chapters.service';

export const ChapterCode = z.object({ code: z.string().regex(CHAPTER_CODE) });

interface ChapterRef {
  code: string;
  title: string;
  subject: string;
  subjectName: string;
}

const refOf = (content: ChapterContent): ChapterRef => ({
  code: content.code,
  title: content.title,
  subject: content.subject,
  subjectName: content.subjectName,
});

type Next = { kind: StudySessionKind; dueOn: string | null } | null;

export interface ChapterList {
  today: string;
  chapters: (ChapterRef & {
    stars: number;
    next: Next;
    setAside: boolean;
    mastered: boolean;
    ongoing: boolean;
  })[];
}

export const serializeList = (
  today: string,
  chapters: Awaited<ReturnType<typeof listChapters>>,
): ChapterList => ({
  today,
  chapters: chapters.map((c) => ({
    ...refOf(c.content),
    stars: c.stars,
    next: c.next,
    setAside: c.setAside,
    mastered: c.mastered,
    ongoing: c.ongoing,
  })),
});

export interface Chapter extends ChapterRef {
  today: string;
  stars: number;
  starsWon: ({ star: number; worksheet: number; date: string; score: number | null } | null)[];
  next: Next;
  setAside: boolean;
  started: boolean;
  mastered: boolean;
  ongoing: boolean;
  history: {
    date: string;
    kind: StudySessionKind;
    worksheet: number;
    attempts: number;
    score: number | null;
    passed: boolean;
  }[];
  pdfs: { label: string; url: string }[];
}

export const serialize = (
  detail: NonNullable<Awaited<ReturnType<typeof chapterDetail>>>,
): Chapter => ({
  ...refOf(detail.content),
  today: detail.today,
  stars: detail.stars,
  starsWon: detail.starsWon,
  next: detail.next,
  setAside: detail.setAside,
  started: detail.started,
  mastered: detail.mastered,
  ongoing: detail.ongoing,
  history: detail.history,
  pdfs: detail.pdfs,
});

export interface Lesson {
  html: string;
}
