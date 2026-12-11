import type { Instance } from '@igojs/db';

import ChapterProgress from '../../models/ChapterProgress';
import type { StudySessionKind } from '../../models/StudySession';
import type { UserRow } from '../../models/User';
import { toYmd } from '../../shared/dates';
import { getChapterContent } from '../tracks/chapters.service';
import { orderedSubjects, subjectToPlace } from '../placement/placement.service';
import * as rules from './today.rules';
import { getToday } from './today.service';
import type { TodaySession } from './today.service';

// « Plutôt une autre matière ? » : pour chaque matière, le prochain chapitre à
// travailler, comme « Aujourd'hui » : l'étape due la plus ancienne, sinon le premier
// chapitre pas encore commencé, sinon l'étape qui revient en premier.

export const subjectsFor = async (student: Instance<UserRow>) => {
  const track = student.track ?? '';
  // getToday d'abord : il rend les chapitres dont la mise de côté est finie, et la
  // progression doit être lue après, sinon elle les voit encore de côté (US-62)
  const today = await getToday(student);
  const [progress, subjects, toPlace] = await Promise.all([
    ChapterProgress.where({ student_id: student.id, track }).list(),
    orderedSubjects(student),
    subjectToPlace(student),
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

  return subjects
    .map((subject) => {
      const available = subject.chapters.filter((c) => c.available);
      if (available.length === 0) {
        return null;
      }
      const steps = available
        .map((c) => byChapter.get(c.code))
        .filter((p) => p && p.next_kind && !p.set_aside_at)
        .toSorted((a, b) => (a!.due_on?.getTime() ?? 0) - (b!.due_on?.getTime() ?? 0));
      const due = steps.find((p) => !p!.due_on || toYmd(p!.due_on) <= today.today);
      const fresh = available.find((c) => !byChapter.has(c.code));
      // plus de chapitre neuf : l'étape qui revient en premier, même à venir
      const proposal = due
        ? card(due.chapter, due.next_kind!)
        : fresh
          ? card(fresh.code, 'new')
          : steps[0]
            ? card(steps[0].chapter, steps[0].next_kind!)
            : null;
      return {
        code: subject.code,
        name: subject.name,
        // son bilan d'entrée reste à passer : rien ne se lance ici avant (US-59)
        placement: subject.code === toPlace,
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
