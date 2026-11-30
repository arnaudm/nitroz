import Answer from '../../models/Answer';
import type { AnswerValue } from '../../models/Answer';
import ErrorReport from '../../models/ErrorReport';
import Follower from '../../models/Follower';
import type { UserRow } from '../../models/User';
import User from '../../models/User';
import { parisToday } from '../../shared/dates';
import { sendMail } from '../../shared/mail';
import { getChapterContent, getWorksheetForm } from '../tracks/chapters.service';
import type { ReportErrorInput, Sheet } from './error-reports.dto';

// Un signalement part par e-mail à l'équipe, et se garde pour l'administration
export const MAX_REPORTS_PER_DAY = 10;
const CONTACT = () => process.env.CONTACT_EMAIL || 'contact@nitroz.fr';

export const SHEET_LABELS: Record<Sheet, string> = {
  cours: 'Fiche de cours',
  'feuille-1': 'Feuille 1',
  'feuille-2': 'Feuille 2',
  'corrige-1': 'Corrigé de la feuille 1',
  'corrige-2': 'Corrigé de la feuille 2',
};

// Le parcours de l'élève ; pour un adulte, celui d'un élève qu'il suit
const trackOf = async (user: UserRow) => {
  if (user.track) {
    return user.track;
  }
  const follow = await Follower.where({ user_id: user.id, status: 'accepted' }).first();
  const student = follow && (await User.find(follow.student_id));
  return student?.track ?? null;
};

const describeValue = (value: AnswerValue | null | undefined) => {
  if (value === null || value === undefined || value === '') {
    return '(vide)';
  }
  return Array.isArray(value) ? `case(s) ${value.map((i) => i + 1).join(', ')}` : value;
};

// La dernière réponse de l'élève à cette question
const lastAnswer = (studentId: number, ref: string) =>
  Answer.where(
    'question_ref = ? AND attempt_id IN (SELECT attempts.id FROM attempts JOIN study_sessions ON study_sessions.id = attempts.study_session_id WHERE study_sessions.student_id = ?)',
    [ref, studentId],
  )
    .order('id desc')
    .first();

export type ReportResult = { ok: true } | { error: 'not_found' | 'quota' };

export const report = async (user: UserRow, input: ReportErrorInput): Promise<ReportResult> => {
  const track = await trackOf(user);
  const content = track && getChapterContent(track, input.chapter);
  if (!track || !content) {
    return { error: 'not_found' };
  }

  let question: { label: string; given: string; expected: string } | null = null;
  if (input.question) {
    const worksheet = input.sheet === 'feuille-1' ? 1 : input.sheet === 'feuille-2' ? 2 : null;
    const found =
      worksheet &&
      input.question.startsWith(`${input.chapter}-f${worksheet}-`) &&
      getWorksheetForm(track, input.chapter, worksheet)?.questions.find(
        (q) => q.ref === input.question,
      );
    if (!found) {
      return { error: 'not_found' };
    }
    const given = user.role === 'student' ? await lastAnswer(user.id, found.ref) : null;
    question = {
      label: `${found.ref} · ${found.label}`,
      given: describeValue(given?.value),
      expected: found.expected?.length
        ? found.expected.join(' | ')
        : found.correct?.length
          ? describeValue(found.correct)
          : '(corrigée par l’IA, voir le corrigé)',
    };
  }

  // au plus 10 par jour, depuis minuit à Paris
  const sent = await ErrorReport.where('user_id = ? AND created_at >= ?', [
    user.id,
    parisToday(),
  ]).count();
  if (sent >= MAX_REPORTS_PER_DAY) {
    return { error: 'quota' };
  }
  // gardé pour l'administration (US-45), et envoyé à l'équipe
  await ErrorReport.create({
    user_id: user.id,
    track,
    chapter: input.chapter,
    sheet: input.sheet,
    question_ref: input.question ?? null,
    question_label: question?.label ?? null,
    given_answer: question?.given ?? null,
    expected_answer: question?.expected ?? null,
    message: input.message,
  });

  const sheet = SHEET_LABELS[input.sheet];
  await sendMail({
    template: 'error-report',
    to: CONTACT(),
    subject: `Signalement · ${input.chapter} · ${sheet}`,
    data: {
      chapter: `${content.code} · ${content.title}`,
      sheet,
      question,
      message: input.message,
      from: user.email,
      role: user.role === 'student' ? 'élève' : 'adulte qui suit un élève',
    },
  });
  return { ok: true };
};
