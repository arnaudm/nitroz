import Follower from '../../models/Follower';
import StudySession from '../../models/StudySession';
import User from '../../models/User';
import { adminEmails } from '../../shared/admin';
import { QUESTION_REF_PARTS } from '../../shared/chapter-codes';
import { addDays, mondayOf, parisTodayYmd, toYmd } from '../../shared/dates';
import { sql } from '../../shared/sql';
import { AI_GRADED } from '../study-sessions/grading';
import { getChapterContent, getWorksheetForm } from '../tracks/chapters.service';
import { getTrack, listOpenTracks } from '../tracks/tracks.service';
import type { Dashboard } from './admin.dto';
import { countOpenReports } from './reports.service';

const DAY = 24 * 60 * 60 * 1000;

// Les comptes des administrateurs, et les élèves qu'ils suivent : des comptes de test
const excludedIds = async () => {
  const emails = adminEmails();
  const admins = emails.length ? await User.where({ email: emails }).list() : [];
  const ids = new Set(admins.map((a) => a.id));
  const follows = ids.size
    ? await Follower.where({ user_id: [...ids], status: 'accepted' }).list()
    : [];
  for (const f of follows) {
    ids.add(f.student_id);
  }
  return ids;
};

const count = <T>(items: T[], keyOf: (item: T) => string) => {
  const counts = new Map<string, number>();
  for (const item of items) {
    counts.set(keyOf(item), (counts.get(keyOf(item)) ?? 0) + 1);
  }
  return counts;
};

const chapterTitle = (track: string, code: string) =>
  `${code} · ${getChapterContent(track, code)?.title ?? ''}`.replace(/ · $/, '');

// « M05-f1-ex2-b » : « M05 · feuille 1 · ex. 2 b »
const questionPlace = (ref: string) => {
  const m = QUESTION_REF_PARTS.exec(ref);
  return m ? `${m[1]} · feuille ${m[2]} · ex. ${m[3]} ${m[4]}` : ref;
};

// Le tableau de bord de l'éditeur : des nombres, calculés à l'ouverture, jamais un nom
export const dashboard = async (now = new Date()): Promise<Dashboard> => {
  const excluded = await excludedIds();
  const notIn = [...excluded, 0];
  const today = parisTodayYmd(now);
  const monday = mondayOf(today);

  const students = (await User.where({ role: 'student' }).list()).filter(
    (u) => !excluded.has(u.id),
  );
  const adults = (await User.where({ role: 'follower' }).list()).filter((u) => !excluded.has(u.id));
  const finished = (await StudySession.where('finished_at IS NOT NULL', []).list()).filter(
    (s) => !excluded.has(s.student_id),
  );

  // Inscriptions
  const signupDay = (u: (typeof students)[number]) => parisTodayYmd(u.created_at);
  const byTrack = count(students, (u) => u.track ?? '');
  const classes = [
    ...new Set([...listOpenTracks().map((t) => t.code), ...byTrack.keys()].filter(Boolean)),
  ]
    .toSorted((a, b) => b.localeCompare(a))
    .map((code) => ({ label: getTrack(code)?.programme ?? code, count: byTrack.get(code) ?? 0 }));
  const byWeek = count(students, (u) => mondayOf(signupDay(u)));
  const firstWeek = [...byWeek.keys()].toSorted()[0] ?? monday;
  const weeks: { week: string; count: number }[] = [];
  for (let w = firstWeek; w <= monday; w = addDays(w, 7)) {
    weeks.push({ week: w, count: byWeek.get(w) ?? 0 });
  }
  const invitedAdults = new Set(
    (await Follower.where({ status: 'accepted', consent: false }).list()).flatMap((f) =>
      f.user_id && !excluded.has(f.user_id) ? [f.user_id] : [],
    ),
  );

  // Activité
  const weekAgo = new Date(now.getTime() - 7 * DAY);
  const active = new Set(
    finished.filter((s) => s.finished_at! >= weekAgo).map((s) => s.student_id),
  );
  const byDay = count(finished, (s) => toYmd(s.day!));
  const days = Array.from({ length: 30 }, (_, i) => {
    const day = addDays(today, i - 29);
    return { day, count: byDay.get(day) ?? 0 };
  });
  const started = new Set(finished.map((s) => s.student_id));
  const twoDaysAgo = new Date(now.getTime() - 2 * DAY);

  // Réussite : le 1er essai noté, sur 30 jours
  const firstTries = await sql<{ passed: number }>(
    `SELECT a.passed FROM attempts a JOIN study_sessions s ON s.id = a.study_session_id
     WHERE a.number = 1 AND a.score IS NOT NULL AND a.submitted_at >= ? AND s.student_id NOT IN (?)`,
    [new Date(now.getTime() - 30 * DAY), notIn],
  );
  const blocked = await sql<{ track: string; chapter: string; students: number }>(
    `SELECT s.track, s.chapter, COUNT(DISTINCT s.student_id) AS students
     FROM attempts a JOIN study_sessions s ON s.id = a.study_session_id
     WHERE a.number = 3 AND a.passed = 0 AND s.student_id NOT IN (?)
     GROUP BY s.track, s.chapter ORDER BY students DESC, s.chapter LIMIT 10`,
    [notIn],
  );

  // Contenu à vérifier
  const questions = await sql<{ ref: string; label: string; answers: number; wrong: number }>(
    `SELECT an.question_ref AS ref, MAX(an.question_label) AS label, COUNT(*) AS answers,
       SUM(an.correct = 0) AS wrong
     FROM answers an JOIN attempts a ON a.id = an.attempt_id
     JOIN study_sessions s ON s.id = a.study_session_id
     WHERE a.submitted_at IS NOT NULL AND an.correct IS NOT NULL
       AND (an.graded_by IS NULL OR an.graded_by <> 'carried_over') AND s.student_id NOT IN (?)
     GROUP BY s.track, an.question_ref HAVING COUNT(*) >= 10
     ORDER BY SUM(an.correct = 0) / COUNT(*) DESC, COUNT(*) DESC LIMIT 20`,
    [notIn],
  );
  const confusions = await sql<{ track: string; chapter: string; label: string; count: number }>(
    `SELECT track, chapter, box_label AS label, COUNT(*) AS count FROM confusions
     WHERE student_id NOT IN (?) GROUP BY track, chapter, box_ref, box_label
     ORDER BY count DESC, chapter LIMIT 10`,
    [notIn],
  );
  // les réponses rédigées remplies, restées hors note : l'IA n'a pas répondu
  const ungraded = await sql<{
    track: string;
    chapter: string;
    worksheet: number;
    ref: string;
  }>(
    `SELECT s.track, s.chapter, s.worksheet, an.question_ref AS ref
     FROM answers an JOIN attempts a ON a.id = an.attempt_id
     JOIN study_sessions s ON s.id = a.study_session_id
     WHERE a.submitted_at >= ? AND a.score IS NOT NULL AND an.correct IS NULL
       AND an.graded_by IS NULL AND an.value IS NOT NULL AND s.student_id NOT IN (?)`,
    [weekAgo, notIn],
  );
  const aiUngraded = ungraded.filter((row) => {
    const question = getWorksheetForm(
      row.track,
      row.chapter,
      row.worksheet as 1 | 2,
    )?.questions.find((q) => q.ref === row.ref);
    return !!question && AI_GRADED.has(question.kind);
  }).length;

  const passedFirst = firstTries.filter((t) => Number(t.passed) === 1).length;
  return {
    signups: {
      total: students.length,
      classes,
      thisWeek: students.filter((u) => signupDay(u) >= monday).length,
      weeks,
      consent: students.filter((u) => u.parent_consent_at).length,
      adults: adults.length,
      invitedAdults: invitedAdults.size,
    },
    activity: {
      active7: active.size,
      days,
      neverStarted: students.filter((u) => u.created_at <= twoDaysAgo && !started.has(u.id)).length,
      deletionWarned: students.filter((u) => u.deletion_warned_at).length,
    },
    success: {
      firstTryRate: firstTries.length ? Math.round((100 * passedFirst) / firstTries.length) : null,
      firstTries: firstTries.length,
      blocked: blocked.map((b) => ({
        chapter: chapterTitle(b.track, b.chapter),
        students: Number(b.students),
      })),
    },
    content: {
      questions: questions.map((q) => ({
        place: questionPlace(q.ref),
        label: q.label,
        answers: Number(q.answers),
        rate: Math.round((100 * Number(q.wrong)) / Number(q.answers)),
      })),
      confusions: confusions.map((c) => ({
        chapter: chapterTitle(c.track, c.chapter),
        label: c.label,
        count: Number(c.count),
      })),
      aiUngraded,
      openReports: await countOpenReports(),
    },
  };
};
