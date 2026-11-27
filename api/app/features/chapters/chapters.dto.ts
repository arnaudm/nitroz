import type { StudySessionKind } from '../../models/StudySession';
import type { ChapterContent } from '../tracks/chapters.service';
import type { listChapters } from './chapters.service';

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
  chapters: (ChapterRef & { stars: number; next: Next; mastered: boolean; ongoing: boolean })[];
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
    mastered: c.mastered,
    ongoing: c.ongoing,
  })),
});
