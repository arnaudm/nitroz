import type { Instance } from '@igojs/db';

import ChapterProgress from '../../models/ChapterProgress';
import StudySession from '../../models/StudySession';
import type {
  StudySessionKind,
  StudySessionRow,
  StudySessionStep,
} from '../../models/StudySession';
import type { UserRow } from '../../models/User';
import { getChapterContent, getLessonHtml } from '../tracks/chapters.service';
import { WORKSHEET_OF } from '../today/today.rules';

// La première étape : le cours pour un nouveau chapitre, l'encadré « À retenir »
// avant de refaire une feuille, directement la feuille 2
const FIRST_STEP: Record<StudySessionKind, StudySessionStep> = {
  new: 'lesson',
  retry: 'reminder',
  worksheet2: 'worksheet',
  review: 'reminder',
};

export const findOngoing = (studentId: number) =>
  StudySession.where({ student_id: studentId, finished_at: null, abandoned_at: null }).first();

const starsOf = async (session: StudySessionRow) =>
  (
    await ChapterProgress.where({
      student_id: session.student_id,
      track: session.track,
      chapter: session.chapter,
    }).first()
  )?.stars ?? 0;

// Ce que l'écran de séance montre : le chapitre et la fiche au cours
export const describe = async (session: StudySessionRow) => {
  const content = getChapterContent(session.track, session.chapter);
  if (!content) {
    return null;
  }
  return {
    session,
    content,
    stars: await starsOf(session),
    lessonHtml: getLessonHtml(session.track, session.chapter),
  };
};

export type StartResult =
  | { session: Instance<StudySessionRow> }
  | { error: 'not_found' | 'mastered' | 'other_ongoing' };

// Lancer une séance : son type vient de la progression du chapitre, pas du navigateur
export const start = async (
  student: Instance<UserRow>,
  chapter: string,
  origin: 'suggested' | 'subject' | 'chosen',
): Promise<StartResult> => {
  const track = student.track ?? '';
  if (!getChapterContent(track, chapter)) {
    return { error: 'not_found' };
  }
  const ongoing = await findOngoing(student.id);
  if (ongoing) {
    return ongoing.chapter === chapter ? { session: ongoing } : { error: 'other_ongoing' };
  }
  const progress = await ChapterProgress.where({ student_id: student.id, track, chapter }).first();
  const kind: StudySessionKind | null = progress ? progress.next_kind : 'new';
  if (!kind) {
    return { error: 'mastered' };
  }
  const session = await StudySession.create({
    student_id: student.id,
    track,
    chapter,
    worksheet: WORKSHEET_OF[kind],
    kind,
    origin,
    step: FIRST_STEP[kind],
    started_at: new Date(),
  });
  return { session };
};

// Fin de la lecture du cours ou du rappel : place à la feuille
export const markLessonRead = async (session: Instance<StudySessionRow>) => {
  if (session.step !== 'lesson' && session.step !== 'reminder') {
    return session;
  }
  return session.update({ lesson_read_at: new Date(), step: 'worksheet' });
};
