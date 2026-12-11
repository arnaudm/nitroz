import Answer from '../../models/Answer';
import Attempt from '../../models/Attempt';
import type { AttemptRow } from '../../models/Attempt';
import ChapterProgress from '../../models/ChapterProgress';
import Confusion from '../../models/Confusion';
import Follower from '../../models/Follower';
import type { Access } from '../../models/Follower';
import Reward from '../../models/Reward';
import StudySchedule from '../../models/StudySchedule';
import StudySession from '../../models/StudySession';
import type { StudySessionRow } from '../../models/StudySession';
import User from '../../models/User';
import type { UserRow } from '../../models/User';
import { addDays, daysBetween, mondayOf, parisTodayYmd, toYmd } from '../../shared/dates';
import type { Ymd } from '../../shared/dates';
import { friendsOf } from '../friends/friends.service';
import { forParent as placementsForParent } from '../placement/placement.service';
import { MAX_ATTEMPTS } from '../study-sessions/grading';
import { SET_ASIDE_SESSIONS } from '../study-sessions/progress.rules';
import { setAsideChapters } from '../today/set-aside.service';
import { getChapterContent } from '../tracks/chapters.service';
import { getTrack } from '../tracks/tracks.service';
import * as rules from '../today/today.rules';
import { trajectory } from './trajectory.rules';

const RECENT = 6;
const CONFUSIONS = 10;

// Un chapitre nommé par son code et son titre, même sans fiche écrite
export const chapterRef = (track: string, code: string) => {
  const content = getChapterContent(track, code);
  if (content) {
    return {
      code,
      title: content.title,
      subject: content.subject as string,
      subjectName: content.subjectName,
    };
  }
  const subject = getTrack(track)?.subjects.find((s) => s.chapters.some((c) => c.code === code));
  return {
    code,
    title: subject?.chapters.find((c) => c.code === code)?.name ?? code,
    subject: subject?.code ?? '',
    subjectName: subject?.name ?? '',
  };
};

// Les élèves qu'un adulte suit, une fois l'invitation acceptée, avec son niveau d'accès pour chacun
export const followedStudents = async (adult: UserRow) => {
  const links = await Follower.where({ user_id: adult.id, status: 'accepted' }).order('id').list();
  const followed: { student: UserRow; access: Access }[] = [];
  for (const link of links) {
    const student = await User.find(link.student_id);
    if (student) {
      followed.push({ student, access: link.access });
    }
  }
  return followed;
};

const lastAttempts = async (sessions: StudySessionRow[]) => {
  const byId = new Map<number, AttemptRow[]>();
  if (sessions.length === 0) {
    return byId;
  }
  const attempts = await Attempt.where({ study_session_id: sessions.map((s) => s.id) })
    .order('number')
    .list();
  for (const a of attempts) {
    byId.set(a.study_session_id, [...(byId.get(a.study_session_id) ?? []), a]);
  }
  return byId;
};

// Le tableau de bord d'un élève : l'encouragement s'arrête à la semaine, la série et les étoiles
export const overview = async (student: UserRow, access: Access, now = new Date()) => {
  const today = parisTodayYmd(now);
  const track = student.track ?? '';
  const [schedules, sessions, progress, rewards, confusions] = await Promise.all([
    StudySchedule.where({ student_id: student.id }).list(),
    StudySession.where({ student_id: student.id }).order('started_at').list(),
    ChapterProgress.where({ student_id: student.id, track }).list(),
    Reward.where({ student_id: student.id }).order('at_session').list(),
    Confusion.where({ student_id: student.id }).order('created_at desc').limit(CONFUSIONS).list(),
  ]);

  const schedule = schedules.map((s) => ({ since: toYmd(s.since), days: s.days }));
  const finished = sessions
    .filter((s) => s.finished_at && s.day)
    .toSorted((a, b) => a.finished_at!.getTime() - b.finished_at!.getTime());
  const finishedDays = finished.map((s) => toYmd(s.day!));
  const attempts = await lastAttempts(finished);
  const last = (s: StudySessionRow) => attempts.get(s.id)?.at(-1) ?? null;

  // Où ça bloque : la dernière séance du chapitre a épuisé ses essais sans étoile
  const latest = new Map<string, StudySessionRow>();
  for (const s of finished) {
    latest.set(s.chapter, s);
  }
  const noStar = (s: StudySessionRow) =>
    last(s)?.passed === false && !attempts.get(s.id)?.some((a) => a.passed);
  const blocked = [...latest.values()]
    .filter((s) => (attempts.get(s.id)?.length ?? 0) >= MAX_ATTEMPTS && noStar(s))
    .map((s) => ({
      chapter: chapterRef(track, s.chapter),
      kind: s.kind,
      score: last(s)?.score ?? null,
    }));

  // La date annoncée au parent est une estimation : elle prolonge le rythme de séances que
  // l'élève tient depuis la mise de côté, sans dépasser `due_on`, qui est le jour où le
  // chapitre revient au plus tard.
  const aside = await setAsideChapters(student.id, progress, today);
  const setAsideReturns = progress
    .filter((p) => aside.has(p.chapter))
    .map((p) => {
      const since = toYmd(p.set_aside_at!);
      const atLatest = p.due_on ? toYmd(p.due_on) : null;
      const elapsed = daysBetween(since, today);
      const doneSince = finished.length - (p.set_aside_after ?? finished.length);
      const left = Math.max(0, SET_ASIDE_SESSIONS - doneSince);
      const perDay = elapsed > 0 ? doneSince / elapsed : 0;
      const guess = perDay > 0 ? addDays(since, elapsed + Math.ceil(left / perDay)) : atLatest;
      const back = !guess || (atLatest && guess > atLatest) ? atLatest : guess;
      return { chapter: chapterRef(track, p.chapter), back: back ?? today };
    });

  const next = rewards.find((r) => !r.reached_at);
  const trackInfo = getTrack(track);

  const monday = mondayOf(today);
  // un chapitre est commencé dès qu'une séance y est lancée, même abandonnée
  const firstStarts = new Map<string, Ymd>();
  for (const s of sessions) {
    if (s.track === track && !firstStarts.has(s.chapter)) {
      firstStarts.set(s.chapter, toYmd(s.started_at));
    }
  }
  const startedCodes = new Set([...progress.map((p) => p.chapter), ...firstStarts.keys()]);
  const base = {
    student,
    access,
    chapters: [...startedCodes].toSorted().map((code) => ({
      chapter: chapterRef(track, code),
      stars: progress.find((p) => p.chapter === code)?.stars ?? 0,
    })),
    weekSessions: finished
      .filter((s) => toYmd(s.day!) >= monday)
      .toReversed()
      .map((s) => ({ id: s.id, chapter: chapterRef(track, s.chapter), date: toYmd(s.day!) })),
    track: trackInfo ? { name: trackInfo.name, exam: trackInfo.exam } : null,
    week: rules.weekProgress(today, schedule, finishedDays),
    streak: rules.streak(today, schedule, finishedDays),
    chaptersStarted: startedCodes.size,
    stars: progress.reduce((sum, p) => sum + p.stars, 0),
  };
  if (access !== 'full') {
    return { ...base, full: null };
  }
  const total = trackInfo?.subjects.reduce((sum, sub) => sum + sub.chapters.length, 0) ?? 0;
  // jusqu'à l'examen ; une classe sans examen va jusqu'à la fin de l'année
  const end = trackInfo?.examDate ?? trackInfo?.endDate ?? null;
  const path =
    end && trajectory(toYmd(student.created_at), end, today, total, [...firstStarts.values()]);
  const full = {
    trajectory: path
      ? { ...path, until: trackInfo?.examDate ? ('exam' as const) : ('end' as const) }
      : null,
    sessionsTotal: finished.length,
    reward: next
      ? { label: next.label, sessionsLeft: Math.max(0, next.at_session - finished.length) }
      : null,
    rewardsToGive: rewards
      .filter((r) => r.reached_at && !r.given_at)
      .map((r) => ({ label: r.label })),
    blocked,
    setAside: setAsideReturns,
    friends: (await friendsOf(student.id)).map((f) => f.firstName),
    confusions: confusions.map((c) => ({
      id: c.id,
      chapter: chapterRef(c.track, c.chapter),
      label: c.box_label,
      level: c.level,
      date: c.created_at,
      seen: c.seen_by_parent_at !== null,
    })),
    recent: finished
      .slice(-RECENT)
      .toReversed()
      .map((s) => ({
        id: s.id,
        chapter: chapterRef(track, s.chapter),
        kind: s.kind,
        day: toYmd(s.day!),
        score: last(s)?.score ?? null,
        passed: last(s)?.passed ?? null,
      })),
    placements: (await placementsForParent(student.id, track)).map((p) => ({
      ...p,
      raised: p.raised.map((r) => ({ chapter: chapterRef(track, r.chapter), said: r.said })),
    })),
  };
  return { ...base, full };
};

export const getFamily = async (adult: UserRow, now = new Date()) => {
  const followed = await followedStudents(adult);
  return {
    today: parisTodayYmd(now),
    students: await Promise.all(followed.map((f) => overview(f.student, f.access, now))),
  };
};

export type SeenResult = { ok: true } | { error: 'not_found' | 'forbidden' };

// Un point « pas compris » vu par un adulte en suivi complet de l'élève
export const markConfusionSeen = async (adult: UserRow, id: number): Promise<SeenResult> => {
  const confusion = await Confusion.find(id);
  if (!confusion) {
    return { error: 'not_found' };
  }
  const followed = await followedStudents(adult);
  if (!followed.some((f) => f.student.id === confusion.student_id && f.access === 'full')) {
    return { error: 'forbidden' };
  }
  if (!confusion.seen_by_parent_at) {
    await confusion.update({ seen_by_parent_at: new Date() });
  }
  return { ok: true };
};

// Le niveau d'un adulte sur un élève, une fois l'invitation acceptée ; null s'il ne le suit pas
export const accessTo = async (adultId: number, studentId: number) =>
  (await Follower.where({ user_id: adultId, student_id: studentId, status: 'accepted' }).first())
    ?.access ?? null;

// Un chapitre est ouvert à l'adulte une fois commencé par l'élève : progression, ou séance lancée
export const startedChapter = async (student: UserRow, code: string) => {
  const track = student.track ?? '';
  const [progress, session] = await Promise.all([
    ChapterProgress.where({ student_id: student.id, track, chapter: code }).first(),
    StudySession.where({ student_id: student.id, track, chapter: code }).first(),
  ]);
  if (!progress && !session) {
    return null;
  }
  return { track, stars: progress?.stars ?? 0 };
};

// Les feuilles dont l'élève a terminé une séance : leur corrigé peut être montré
export const doneWorksheets = async (student: UserRow, code: string) => {
  const sessions = await StudySession.where(
    'student_id = ? AND track = ? AND chapter = ? AND finished_at IS NOT NULL',
    [student.id, student.track ?? '', code],
  ).list();
  return new Set(sessions.map((s) => s.worksheet));
};

// Le détail, pour le suivi complet : chaque chapitre du programme, ses séances, chaque essai et chaque réponse
export const detailOf = async (student: UserRow) => {
  const track = student.track ?? '';
  const [progress, sessions] = await Promise.all([
    ChapterProgress.where({ student_id: student.id, track }).list(),
    StudySession.where({ student_id: student.id, track }).order('started_at').list(),
  ]);
  const shown = sessions.filter((s) => s.finished_at || !s.abandoned_at);
  const attempts =
    shown.length > 0
      ? await Attempt.where({ study_session_id: shown.map((s) => s.id) })
          .order('number')
          .list()
      : [];
  const submitted = attempts.filter((a) => a.submitted_at);
  const answers =
    submitted.length > 0
      ? await Answer.where({ attempt_id: submitted.map((a) => a.id) })
          .order('id')
          .list()
      : [];

  const sessionView = (s: StudySessionRow) => ({
    id: s.id,
    kind: s.kind,
    worksheet: s.worksheet,
    date: toYmd(s.day ?? s.started_at),
    finished: s.finished_at !== null,
    attempts: submitted
      .filter((a) => a.study_session_id === s.id)
      .map((a) => ({
        number: a.number,
        score: a.score,
        passed: a.passed,
        answers: answers
          .filter((ans) => ans.attempt_id === a.id)
          .map((ans) => ({
            ref: ans.question_ref,
            label: ans.question_label,
            value: ans.value,
            correct: ans.correct,
            gradedBy: ans.graded_by,
            feedback: ans.feedback,
          })),
      })),
  });

  return (getTrack(track)?.subjects ?? []).map((subject) => {
    const chapters = subject.chapters.map((c) => {
      const p = progress.find((row) => row.chapter === c.code);
      const own = shown.filter((s) => s.chapter === c.code);
      return {
        chapter: chapterRef(track, c.code),
        available: c.available,
        started: !!p || sessions.some((s) => s.chapter === c.code),
        stars: p?.stars ?? 0,
        sessions: own.toReversed().map(sessionView),
      };
    });
    return {
      code: subject.code as string,
      name: subject.name,
      stars: chapters.reduce((sum, c) => sum + c.stars, 0),
      chapters,
    };
  });
};
