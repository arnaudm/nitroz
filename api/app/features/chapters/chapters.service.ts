import type { Instance } from '@igojs/db';

import ChapterProgress from '../../models/ChapterProgress';
import StudySession from '../../models/StudySession';
import type { StudySessionKind } from '../../models/StudySession';
import type { UserRow } from '../../models/User';
import { toYmd } from '../../shared/dates';
import { getChapterContent } from '../tracks/chapters.service';

// Les chapitres de l'élève : ceux qu'il a commencés

const ongoingOf = (studentId: number) =>
  StudySession.where({ student_id: studentId, finished_at: null, abandoned_at: null }).first();

// Les chapitres commencés : avec une progression, ou une première séance en cours
export const listChapters = async (student: Instance<UserRow>) => {
  const track = student.track ?? '';
  const [rows, ongoing] = await Promise.all([
    ChapterProgress.where({ student_id: student.id, track }).list(),
    ongoingOf(student.id),
  ]);
  const codes = new Set(rows.map((r) => r.chapter));
  if (ongoing && ongoing.track === track) {
    codes.add(ongoing.chapter);
  }
  return [...codes]
    .toSorted()
    .map((code) => {
      const content = getChapterContent(track, code);
      const progress = rows.find((r) => r.chapter === code);
      return (
        content && {
          content,
          stars: progress?.stars ?? 0,
          next: progress ? nextOf(progress.next_kind, progress.due_on) : null,
          mastered: !!progress && progress.next_kind === null,
          ongoing: ongoing?.chapter === code,
        }
      );
    })
    .filter((c) => c !== null);
};

const nextOf = (kind: StudySessionKind | null, dueOn: Date | null) =>
  kind ? { kind, dueOn: dueOn ? toYmd(dueOn) : null } : null;
