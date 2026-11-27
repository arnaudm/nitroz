import type { Instance } from '@igojs/db';

import ChapterProgress from '../../models/ChapterProgress';
import type { StudySessionKind } from '../../models/StudySession';
import type { UserRow } from '../../models/User';
import { getChapterContent } from '../tracks/chapters.service';
import { getTrack } from '../tracks/tracks.service';
import * as rules from './today.rules';
import { getToday } from './today.service';
import type { TodaySession } from './today.service';

// « Plutôt une autre matière ? » : pour chaque matière, le prochain chapitre à
// travailler (règle de la maquette, proposition()) : celui dont l'étape vient le
// plus tôt, sinon le premier pas encore commencé, dans l'ordre de la matière.

export const subjectsFor = async (student: Instance<UserRow>) => {
  const track = student.track ?? '';
  const [progress, today] = await Promise.all([
    ChapterProgress.where({ student_id: student.id, track }).list(),
    getToday(student),
  ]);
  const byChapter = new Map(progress.map((p) => [p.chapter, p]));
  const proposedToday = today.sessions.find((s) => s.status !== 'done')?.content.subject ?? null;

  const card = (chapter: string, kind: StudySessionKind): TodaySession | null => {
    const content = getChapterContent(track, chapter);
    if (!content) {
      return null;
    }
    const worksheet = content.worksheets[rules.WORKSHEET_OF[kind]];
    return {
      status: 'todo',
      kind,
      content,
      stars: byChapter.get(chapter)?.stars ?? 0,
      minutes: rules.sessionMinutes(kind, worksheet?.minutes ?? 15),
      score: null,
      passed: null,
      step: null,
      exercisesDone: [],
    };
  };

  return (getTrack(track)?.subjects ?? [])
    .map((subject) => {
      const available = subject.chapters.filter((c) => c.available);
      if (available.length === 0) {
        return null;
      }
      const due = available
        .map((c) => byChapter.get(c.code))
        .filter((p) => p && p.next_kind)
        .toSorted((a, b) => (a!.due_on?.getTime() ?? 0) - (b!.due_on?.getTime() ?? 0))[0];
      const fresh = available.find((c) => !byChapter.has(c.code));
      const proposal = due
        ? card(due.chapter, due.next_kind!)
        : fresh
          ? card(fresh.code, 'new')
          : null;
      return {
        code: subject.code,
        name: subject.name,
        started: available.filter((c) => byChapter.has(c.code)).length,
        proposedToday: subject.code === proposedToday,
        proposal,
        // les autres chapitres de la matière, repliés : rien n'est verrouillé
        others: available
          .filter((c) => c.code !== proposal?.content.code)
          .map((c) => ({
            code: c.code,
            title: getChapterContent(track, c.code)?.title ?? c.name,
            stars: byChapter.get(c.code)?.stars ?? 0,
          })),
      };
    })
    .filter((s) => s !== null);
};
