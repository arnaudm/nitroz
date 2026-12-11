import type { Instance } from '@igojs/db';

import type { ChapterProgressRow } from '../../models/ChapterProgress';
import StudySession from '../../models/StudySession';
import { toYmd } from '../../shared/dates';
import type { Ymd } from '../../shared/dates';
import { setAsideOver } from '../study-sessions/progress.rules';

// Les chapitres encore de côté, et la marque effacée pour ceux qui reviennent : après sept
// séances terminées, ou le jour où leur `due_on`, posé à un mois, arrive.
export const setAsideChapters = async (
  studentId: number,
  chapterProgresses: Instance<ChapterProgressRow>[],
  today: Ymd,
): Promise<Set<string>> => {
  const marked = chapterProgresses.filter((p) => p.set_aside_at);
  if (marked.length === 0) {
    return new Set();
  }
  const finished = (await StudySession.where({ student_id: studentId }).list()).filter(
    (s) => s.finished_at,
  ).length;

  const aside = new Set<string>();
  for (const progress of marked) {
    const bySessions = setAsideOver({ after: progress.set_aside_after ?? finished }, finished);
    const byMonth = !!progress.due_on && toYmd(progress.due_on) <= today;
    if (bySessions || byMonth) {
      await liftSetAside(progress, today);
    } else {
      aside.add(progress.chapter);
    }
  }
  return aside;
};

// Le chapitre n'est plus de côté : la marque tombe, et avec elle la date du mois qui
// l'écartait des séances du jour.
export const liftSetAside = async (progress: Instance<ChapterProgressRow>, today: Ymd) => {
  const due = progress.due_on && toYmd(progress.due_on);
  await progress.update({
    set_aside_at: null,
    set_aside_after: null,
    ...(due && due > today ? { due_on: new Date(`${today}T00:00:00`) } : {}),
  });
};
