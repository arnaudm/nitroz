import type { Instance } from '@igojs/db';

import Attempt from '../../models/Attempt';
import ChapterProgress from '../../models/ChapterProgress';
import Reward from '../../models/Reward';
import StudySchedule from '../../models/StudySchedule';
import StudySession from '../../models/StudySession';
import type { StudySessionKind, StudySessionStep } from '../../models/StudySession';
import type { UserRow } from '../../models/User';
import { parisTodayYmd, toYmd } from '../../shared/dates';
import type { Ymd } from '../../shared/dates';
import { doneExercises } from '../study-sessions/study-sessions.service';
import { getChapterContent } from '../tracks/chapters.service';
import type { ChapterContent } from '../tracks/chapters.service';
import { orderedSubjects, subjectToPlace } from '../placement/placement.service';
import { SUBJECTS } from '../tracks/tracks.service';
import * as rules from './today.rules';
import { setAsideChapters } from './set-aside.service';

export type SessionStatus = 'done' | 'ongoing' | 'todo';

export interface TodaySession {
  status: SessionStatus;
  kind: StudySessionKind;
  content: ChapterContent;
  stars: number;
  minutes: number;
  // une séance faite : le score de son dernier essai
  score: number | null;
  passed: boolean | null;
  // une séance en cours : l'étape où la reprendre, et les exercices déjà faits (à partir de 1)
  step: StudySessionStep | null;
  exercisesDone: number[];
}

export const getToday = async (student: Instance<UserRow>, now = new Date()) => {
  const today = parisTodayYmd(now);
  const track = student.track ?? '';

  const [schedules, sessions, progressRows, reward] = await Promise.all([
    StudySchedule.where({ student_id: student.id }).list(),
    StudySession.where({ student_id: student.id }).order('started_at').list(),
    ChapterProgress.where({ student_id: student.id, track }).list(),
    Reward.where({ student_id: student.id, reached_at: null }).order('at_session').first(),
  ]);

  const schedule = schedules.map((s) => ({ since: toYmd(s.since), days: s.days }));
  const finished = sessions.filter((s) => s.finished_at && s.day);
  const finishedDays: Ymd[] = finished.map((s) => toYmd(s.day!));
  // rend les chapitres dont la mise de côté est finie : leur `due_on` retombe à aujourd'hui
  await setAsideChapters(student.id, progressRows, today);
  const progress = progressRows.map((p) => ({
    chapter: p.chapter,
    nextKind: p.next_kind,
    dueOn: p.due_on ? toYmd(p.due_on) : null,
  }));
  const stars = new Map(progressRows.map((p) => [p.chapter, p.stars]));
  const subjects = await orderedSubjects(student);
  const toPlace = await subjectToPlace(student);

  const card = (
    chapter: string,
    kind: StudySessionKind,
    status: SessionStatus,
    extra: Partial<TodaySession> = {},
  ): TodaySession | null => {
    const content = getChapterContent(track, chapter);
    if (!content) {
      return null;
    }
    const worksheet = content.worksheets[rules.WORKSHEET_OF[kind]];
    return {
      status,
      kind,
      content,
      stars: stars.get(chapter) ?? 0,
      minutes: rules.sessionMinutes(kind, worksheet?.minutes ?? 15),
      score: null,
      passed: null,
      step: null,
      exercisesDone: [],
      ...extra,
    };
  };

  // Les séances faites aujourd'hui, celle en cours, puis les suivantes, sur des chapitres différents
  const list: TodaySession[] = [];
  const taken = new Set<string>();
  const doneToday = finished
    .filter((s) => toYmd(s.day!) === today)
    .toSorted((a, b) => a.finished_at!.getTime() - b.finished_at!.getTime());
  for (const s of doneToday) {
    const last = await Attempt.where({ study_session_id: s.id }).order('number desc').first();
    const c = card(s.chapter, s.kind, 'done', {
      score: last?.score ?? null,
      passed: last?.passed ?? null,
    });
    if (c) {
      list.push(c);
      taken.add(s.chapter);
    }
  }
  const ongoing = sessions.find((s) => !s.finished_at && !s.abandoned_at);
  if (ongoing) {
    const c = card(ongoing.chapter, ongoing.kind, 'ongoing', {
      step: ongoing.step,
      exercisesDone: await doneExercises(ongoing),
    });
    if (c) {
      list.push(c);
      taken.add(ongoing.chapter);
    }
  }
  // Le bilan d'une matière prend la place de sa première séance : il entre dans la file à
  // son tour, comme une séance, et l'équilibrage des matières décide quand (US-59).
  let placementAt: number | null = null;
  const toPropose = rules.SESSIONS_PER_DAY;
  while (list.length < toPropose) {
    const next = rules.proposeSession(today, progress, subjects, taken);
    if (!next) {
      break;
    }
    const subject = getChapterContent(track, next.chapter)?.subject;
    if (toPlace && subject === toPlace) {
      placementAt = list.length;
      break;
    }
    taken.add(next.chapter);
    const c = card(next.chapter, next.kind, 'todo');
    if (c) {
      list.push(c);
    }
  }
  const placement =
    toPlace && placementAt !== null
      ? {
          code: toPlace,
          name: SUBJECTS.find((s) => s.code === toPlace)?.name ?? toPlace,
          position: placementAt,
        }
      : null;

  // Ce qui viendrait ensuite, si l'élève en a encore envie (US-69)
  const dayDone = list.length > 0 && list.every((s) => s.status === 'done');
  const next =
    dayDone && !placement
      ? rules.proposeExtraSession(today, progress, subjects, taken, toPlace)
      : null;
  const extra = next ? card(next.chapter, next.kind, 'todo') : null;

  return {
    today,
    placement,
    extra,
    week: rules.weekProgress(today, schedule, finishedDays),
    sessions: list,
    streak: rules.streak(today, schedule, finishedDays),
    reward: reward
      ? { label: reward.label, sessionsLeft: Math.max(0, reward.at_session - finished.length) }
      : null,
  };
};
