import type { Instance } from '@igojs/db';

import Answer from '../../models/Answer';
import type { AnswerValue } from '../../models/Answer';
import Attempt from '../../models/Attempt';
import type { AttemptRow } from '../../models/Attempt';
import ChapterProgress from '../../models/ChapterProgress';
import Reward from '../../models/Reward';
import StudySession from '../../models/StudySession';
import type {
  StudySessionKind,
  StudySessionRow,
  StudySessionStep,
} from '../../models/StudySession';
import type { UserRow } from '../../models/User';
import StudySchedule from '../../models/StudySchedule';
import { addDays, parisToday, parisTodayYmd, toYmd } from '../../shared/dates';
import {
  getAnswerKeyHtml,
  getChapterContent,
  getExerciseForAi,
  getLessonHtml,
  getWorksheetForm,
} from '../tracks/chapters.service';
import type { Question } from '../tracks/worksheet';
import { streak, weekProgress, WORKSHEET_OF } from '../today/today.rules';
import { outcomeOf } from './progress.rules';
import { exerciseNumber, gradeExpressionWithAi, gradeWithAi } from './ai-grading';
import { reachRewards } from '../rewards/rewards.service';
import {
  AI_GRADED,
  MAX_ATTEMPTS,
  UNREADABLE,
  feedbackFor,
  gradeAnswer,
  gradeCalc,
  hintOf,
  nearMissHint,
  scoreOf,
  statementTarget,
} from './grading';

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

// La dernière séance terminée sur un chapitre : son bilan se relit
export const findLastFinished = (studentId: number, chapter: string) =>
  StudySession.where('student_id = ? AND chapter = ? AND finished_at IS NOT NULL', [
    studentId,
    chapter,
  ])
    .order('finished_at desc')
    .first();

const starsOf = async (session: StudySessionRow) =>
  (
    await ChapterProgress.where({
      student_id: session.student_id,
      track: session.track,
      chapter: session.chapter,
    }).first()
  )?.stars ?? 0;

const formOf = (session: StudySessionRow) =>
  getWorksheetForm(session.track, session.chapter, session.worksheet as 1 | 2);

// L'expression d'une zone de calcul seule dans son exercice, lue dans l'énoncé
const calcTargetOf = (session: StudySessionRow, questions: Question[], question: Question) => {
  const n = exerciseNumber(question.ref);
  if (questions.filter((q) => q.kind === 'calc' && exerciseNumber(q.ref) === n).length !== 1) {
    return null;
  }
  const exercise = getExerciseForAi(session.track, session.chapter, session.worksheet, n);
  return exercise ? statementTarget(exercise.statement) : null;
};

// L'essai en cours : le dernier ; il est créé quand la feuille s'ouvre
export const currentAttempt = async (session: StudySessionRow) => {
  const last = await Attempt.where({ study_session_id: session.id }).order('number desc').first();
  return last ?? Attempt.create({ study_session_id: session.id, number: 1 });
};

// Le dernier essai validé : le résultat, le corrigé et le bilan s'y appuient
const gradedAttempt = (session: StudySessionRow) =>
  Attempt.where('study_session_id = ? AND submitted_at IS NOT NULL', [session.id])
    .order('number desc')
    .first();

// Les corrections commencées sur le résultat : un essai pas encore validé, qui ne compte pas
const draftAttempt = (session: StudySessionRow) =>
  Attempt.where({ study_session_id: session.id, submitted_at: null }).order('number desc').first();

// Une feuille validée se corrige tant qu'elle a des questions à revoir et qu'il reste un essai
const canCorrect = async (attempt: AttemptRow) =>
  attempt.number < MAX_ATTEMPTS &&
  !!(await Answer.where({ attempt_id: attempt.id, correct: false }).first());

// Crée la ligne, sauf si une requête concurrente vient de la créer (clé unique) : null alors
const createUnlessTaken = async <T>(create: () => Promise<T>): Promise<T | null> => {
  try {
    return await create();
  } catch (error) {
    if ((error as { code?: string } | null)?.code === 'ER_DUP_ENTRY') {
      return null;
    }
    throw error;
  }
};

// À la première correction, l'essai suivant reprend toutes les réponses : les justes
// verrouillées, les autres à reprendre. Des corrections arrivent ensemble (« Valider mes
// corrections » envoie ce qui attendait) : l'essai est créé une fois, et chacune complète
// ce qui manque à la copie sans écraser ce qu'une autre y a déjà écrit.
const ensureDraft = async (session: StudySessionRow, graded: AttemptRow) => {
  const existing = await draftAttempt(session);
  const draft =
    existing && existing.number > graded.number
      ? existing
      : ((await createUnlessTaken(() =>
          Attempt.create({ study_session_id: session.id, number: graded.number + 1 }),
        )) ?? (await draftAttempt(session)));
  if (!draft) {
    throw new Error('Essai de correction introuvable');
  }
  const copied = new Set(
    (await Answer.where({ attempt_id: draft.id }).list()).map((a) => a.question_ref),
  );
  for (const answer of await Answer.where({ attempt_id: graded.id }).list()) {
    if (copied.has(answer.question_ref)) {
      continue;
    }
    await createUnlessTaken(() =>
      Answer.create({
        attempt_id: draft.id,
        question_ref: answer.question_ref,
        question_label: answer.question_label,
        value: answer.value,
        correct: answer.correct === true ? true : null,
        graded_by: answer.correct === true ? 'carried_over' : null,
      }),
    );
  }
  return draft;
};

// L'étoile est gagnée au premier essai réussi : un essai suivant ne la retire pas
const starWon = async (session: StudySessionRow) =>
  !!(await Attempt.where({ study_session_id: session.id, passed: true }).first());

// La réussite de la séance : celle de son dernier essai, ou d'un essai d'avant
const passedOf = async (session: StudySessionRow, attempt: { passed: boolean | null }) =>
  attempt.passed === null ? null : attempt.passed || (await starWon(session));

// Ce que l'écran de séance montre : le chapitre, la fiche au cours, la feuille et
// les réponses déjà saisies à la feuille
export const describe = async (session: StudySessionRow) => {
  const content = getChapterContent(session.track, session.chapter);
  if (!content) {
    return null;
  }
  let worksheet = null;
  let result = null;
  if (session.step === 'worksheet') {
    const form = formOf(session);
    const attempt = await currentAttempt(session);
    const answers = await Answer.where({ attempt_id: attempt.id }).list();
    worksheet = form && {
      number: session.worksheet,
      attempt: attempt.number,
      html: form.html,
      questions: form.questions,
      answers: Object.fromEntries(answers.map((a) => [a.question_ref, a.value])),
      locked: answers.filter((a) => a.graded_by === 'carried_over').map((a) => a.question_ref),
    };
  }
  const graded =
    session.step === 'result' || session.step === 'answer_key'
      ? await gradedAttempt(session)
      : null;
  const form = graded && formOf(session);
  if (graded && form) {
    const answers = await Answer.where({ attempt_id: graded.id }).list();
    // les corrections commencées sur le résultat, pas encore validées
    const draft = session.step === 'result' ? await draftAttempt(session) : null;
    const pending = draft && draft.number > graded.number ? draft : null;
    const shown = pending ? await Answer.where({ attempt_id: pending.id }).list() : answers;
    const previous =
      graded.number > 1
        ? await Attempt.where({ study_session_id: session.id, number: graded.number - 1 }).first()
        : null;
    const wasWrong = previous
      ? (await Answer.where({ attempt_id: previous.id, correct: false }).list()).map(
          (a) => a.question_ref,
        )
      : [];
    worksheet = {
      number: session.worksheet,
      attempt: graded.number,
      html: form.html,
      questions: form.questions,
      answers: Object.fromEntries(shown.map((a) => [a.question_ref, a.value])),
      locked: [],
    };
    const marks = Object.fromEntries(answers.map((a) => [a.question_ref, a.correct]));
    const toRedo = form.questions.filter((q) => marks[q.ref] === false);
    const canRetry = session.step === 'result' && toRedo.length > 0 && graded.number < MAX_ATTEMPTS;
    result = {
      score: graded.score,
      passed: await passedOf(session, graded),
      attempt: graded.number,
      // les questions à revoir de l'essai d'avant, justes à celui-ci
      improved: previous ? wasWrong.filter((ref) => marks[ref] === true).length : null,
      marks,
      hints: Object.fromEntries(toRedo.map((q) => [q.ref, hintOf(q)])),
      feedback: Object.fromEntries(
        toRedo.flatMap((q) => {
          const answer = answers.find((a) => a.question_ref === q.ref);
          const exercise =
            answer?.graded_by === 'ai'
              ? getExerciseForAi(
                  session.track,
                  session.chapter,
                  session.worksheet,
                  exerciseNumber(q.ref),
                )
              : null;
          const shownFeedback = feedbackFor(q, answer, form.questions, exercise);
          return shownFeedback ? [[q.ref, shownFeedback]] : [];
        }),
      ),
      redoCount: toRedo.length,
      // réussie ou non, une feuille qui a des questions à revoir se corrige, 3 essais au plus
      canRetry,
      // ce qui se corrige sur place : tout sauf les réponses justes
      editable: canRetry
        ? form.questions.filter((q) => marks[q.ref] !== true).map((q) => q.ref)
        : [],
      // des corrections sont commencées : « Valider mes corrections »
      pending: !!pending,
      // rédactions remplies que l'IA n'a pas pu corriger, sur une feuille notée
      aiUngraded:
        graded.score === null
          ? 0
          : form.questions.filter(
              (q) =>
                AI_GRADED.has(q.kind) &&
                answers.some(
                  (a) => a.question_ref === q.ref && a.correct === null && filled(q, a.value),
                ),
            ).length,
    };
  }
  return {
    session,
    content,
    stars: await starsOf(session),
    lessonHtml: getLessonHtml(session.track, session.chapter),
    worksheet,
    result,
    summary: session.step === 'summary' ? await summaryOf(session) : null,
  };
};

const filled = (question: Question, value: AnswerValue | null | undefined) =>
  question.kind === 'check'
    ? Array.isArray(value) && value.length > 0
    : typeof value === 'string' && value.trim() !== '';

// Les exercices faits (numérotés à partir de 1) : tous une fois la feuille rendue,
// sinon ceux de l'essai en cours dont chaque champ requis est rempli
export const doneExercises = async (session: StudySessionRow): Promise<number[]> => {
  if (session.step === 'lesson' || session.step === 'reminder') {
    return [];
  }
  const form = formOf(session);
  if (!form) {
    return [];
  }
  const byExercise = new Map<number, Question[]>();
  for (const q of form.questions) {
    const n = Number(/-ex(\d+)-/.exec(q.ref)?.[1] ?? 0);
    if (n > 0) {
      byExercise.set(n, [...(byExercise.get(n) ?? []), q]);
    }
  }
  if (session.step !== 'worksheet') {
    return [...byExercise.keys()];
  }
  const attempt = await Attempt.where({ study_session_id: session.id })
    .order('number desc')
    .first();
  if (!attempt) {
    return [];
  }
  const answers = new Map(
    (await Answer.where({ attempt_id: attempt.id }).list()).map((a) => [a.question_ref, a.value]),
  );
  const isFilled = (q: Question) => filled(q, answers.get(q.ref));
  return [...byExercise]
    .filter(([, qs]) => qs.some(isFilled) && qs.every((q) => !q.required || isFilled(q)))
    .map(([n]) => n);
};

const fits = (question: Question, value: AnswerValue) =>
  question.kind === 'check'
    ? Array.isArray(value) &&
      value.every((i) => i < question.options!) &&
      new Set(value).size === value.length
    : typeof value === 'string';

export type AnswerResult =
  | { ok: true }
  | { error: 'not_worksheet' | 'unknown_question' | 'invalid' | 'locked' };

// Une réponse enregistrée au fil de la saisie, dans l'essai en cours
export const saveAnswer = async (
  session: StudySessionRow,
  ref: string,
  value: AnswerValue,
): Promise<AnswerResult> => {
  if (session.step !== 'worksheet' && session.step !== 'result') {
    return { error: 'not_worksheet' };
  }
  const question = formOf(session)?.questions.find((q) => q.ref === ref);
  if (!question) {
    return { error: 'unknown_question' };
  }
  if (!fits(question, value)) {
    return { error: 'invalid' };
  }
  let attempt: AttemptRow;
  if (session.step === 'worksheet') {
    attempt = await currentAttempt(session);
  } else {
    // sur le résultat : une correction, dans l'essai suivant, tant qu'il en reste un
    const graded = await gradedAttempt(session);
    if (!graded || !(await canCorrect(graded))) {
      return { error: 'not_worksheet' };
    }
    attempt = await ensureDraft(session, graded);
  }
  const existing = await Answer.where({ attempt_id: attempt.id, question_ref: ref }).first();
  if (existing?.graded_by === 'carried_over') {
    return { error: 'locked' };
  }
  if (existing) {
    await existing.update({ value });
    return { ok: true };
  }
  const created = await createUnlessTaken(() =>
    Answer.create({
      attempt_id: attempt.id,
      question_ref: ref,
      question_label: question.label,
      value,
    }),
  );
  if (!created) {
    // la copie de l'essai précédent l'a écrite entre-temps : la correction la remplace
    const copied = await Answer.where({ attempt_id: attempt.id, question_ref: ref }).first();
    if (copied?.graded_by === 'carried_over') {
      return { error: 'locked' };
    }
    await copied?.update({ value });
  }
  return { ok: true };
};

export type SubmitResult =
  | { session: Instance<StudySessionRow> }
  | { error: 'not_worksheet' }
  | { missing: string[] };

// Valider la feuille : toutes les réponses obligatoires sont là. La correction
// viendra avec l'écran de résultat.
export const submitWorksheet = async (
  session: Instance<StudySessionRow>,
): Promise<SubmitResult> => {
  // la feuille, ou les corrections commencées sur le résultat
  const draft = session.step === 'result' ? await draftAttempt(session) : null;
  const graded = draft && (await gradedAttempt(session));
  if (session.step !== 'worksheet' && !(draft && graded && draft.number > graded.number)) {
    return { error: 'not_worksheet' };
  }
  const form = formOf(session);
  const attempt = draft ?? (await currentAttempt(session));
  const rows = new Map(
    (await Answer.where({ attempt_id: attempt.id }).list()).map((a) => [a.question_ref, a]),
  );
  // une juste gardée ne manque jamais, même si la fiche a changé le type de sa question
  const missing = (form?.questions ?? [])
    .filter((q) => {
      const row = rows.get(q.ref);
      return q.required && row?.graded_by !== 'carried_over' && !filled(q, row?.value);
    })
    .map((q) => q.ref);
  if (missing.length > 0) {
    return { missing };
  }
  // Correction par règle : juste, à revoir, ou hors note ; les justes gardées restent justes.
  // Les rédactions et les calculs passent par l'IA.
  const results = await Promise.all(
    (form?.questions ?? []).map(async (question): Promise<boolean | null> => {
      const row = rows.get(question.ref);
      if (row?.graded_by === 'carried_over') {
        return true;
      }
      if (!row || !filled(question, row.value)) {
        return null;
      }
      if (AI_GRADED.has(question.kind)) {
        const byRule =
          question.kind === 'calc'
            ? gradeCalc(
                question.label,
                String(row.value),
                calcTargetOf(session, form?.questions ?? [], question),
              )
            : null;
        if (byRule !== null) {
          await row.update({
            correct: byRule.correct,
            graded_by: 'rule',
            feedback: byRule.feedback,
          });
          return byRule.correct;
        }
        try {
          const grade = await gradeWithAi(
            session.track,
            session.chapter,
            session.worksheet,
            question,
            String(row.value),
          );
          await row.update({
            correct: grade.correct,
            graded_by: 'ai',
            feedback: grade.missing || null,
          });
          return grade.correct;
        } catch {
          // l'IA n'a pas répondu : la feuille n'est pas bloquée, la réponse est hors note
          await row.update({ correct: null, graded_by: null, feedback: null });
          return null;
        }
      }
      const correct = gradeAnswer(question, row.value);
      if (correct === UNREADABLE) {
        // une expression que la règle ne sait pas lire : l'IA tranche, sinon hors note
        try {
          const ok = await gradeExpressionWithAi(session.track, question, String(row.value));
          await row.update({ correct: ok, graded_by: 'ai', feedback: null });
          return ok;
        } catch {
          await row.update({ correct: null, graded_by: null, feedback: null });
          return null;
        }
      }
      await row.update({
        correct,
        graded_by: correct === null ? null : 'rule',
        feedback: correct === false ? nearMissHint(question, row.value) : null,
      });
      return correct;
    }),
  );
  const { score, passed } = scoreOf(results);
  await attempt.update({ submitted_at: new Date(), score, passed });
  return { session: await session.update({ step: 'result' }) };
};

export type RetryResult = { session: Instance<StudySessionRow> } | { error: 'not_allowed' };

// Le corrigé : après la réussite, le 3e essai, ou une feuille qui n'est pas corrigée
export const openAnswerKey = async (session: Instance<StudySessionRow>): Promise<RetryResult> => {
  const attempt = await gradedAttempt(session);
  const allowed =
    session.step === 'result' &&
    !!attempt &&
    ((await passedOf(session, attempt)) !== false || attempt.number >= MAX_ATTEMPTS);
  if (!allowed) {
    return { error: 'not_allowed' };
  }
  // les corrections pas validées sont abandonnées : le corrigé suit le dernier essai validé
  await Attempt.where({ study_session_id: session.id, submitted_at: null }).delete();
  return { session: await session.update({ step: 'answer_key' }) };
};

export type StartResult =
  | { session: Instance<StudySessionRow> }
  | { error: 'not_found' | 'mastered' | 'other_ongoing' };

// Lancer une séance : son type vient de la progression du chapitre, pas du navigateur
export const start = async (
  student: Instance<UserRow>,
  chapter: string,
  origin: 'suggested' | 'subject' | 'chosen',
  replace = false,
): Promise<StartResult> => {
  const track = student.track ?? '';
  if (!getChapterContent(track, chapter)) {
    return { error: 'not_found' };
  }
  const ongoing = await findOngoing(student.id);
  if (ongoing?.chapter === chapter) {
    return { session: ongoing };
  }
  const progress = await ChapterProgress.where({ student_id: student.id, track, chapter }).first();
  const kind: StudySessionKind | null = progress ? progress.next_kind : 'new';
  if (!kind) {
    return { error: 'mastered' };
  }
  if (ongoing) {
    if (!replace) {
      return { error: 'other_ongoing' };
    }
    // l'autre s'arrête : rien n'est perdu, son chapitre garde sa progression et reviendra
    await ongoing.update({ abandoned_at: new Date() });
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
  const updated = await session.update({ lesson_read_at: new Date(), step: 'worksheet' });
  await currentAttempt(updated);
  return updated;
};

// Le corrigé est fermé avant la réussite ou le 3e essai ; une feuille non notée l'ouvre
const answerKeyOpen = async (session: StudySessionRow) => {
  if (session.step === 'answer_key' || session.step === 'summary') {
    return true;
  }
  if (session.step !== 'result') {
    return false;
  }
  const attempt = await gradedAttempt(session);
  return (
    !!attempt && ((await passedOf(session, attempt)) !== false || attempt.number >= MAX_ATTEMPTS)
  );
};

export type AnswerKeyResult =
  | { html: string; toReview: { ref: string; label: string }[] }
  | { error: 'forbidden' | 'missing' };

// Le corrigé de la feuille, avec un rappel des questions à revoir du dernier essai
export const answerKey = async (session: StudySessionRow): Promise<AnswerKeyResult> => {
  if (!(await answerKeyOpen(session))) {
    return { error: 'forbidden' };
  }
  const html = getAnswerKeyHtml(session.track, session.chapter, session.worksheet);
  if (!html) {
    return { error: 'missing' };
  }
  const attempt = (await gradedAttempt(session))!;
  const toReview = (await Answer.where({ attempt_id: attempt.id, correct: false }).list()).map(
    (a) => ({ ref: a.question_ref, label: a.question_label }),
  );
  return { html, toReview };
};

export type FinishResult = { session: Instance<StudySessionRow> } | { error: 'not_allowed' };

// Terminer la séance : elle compte pour la semaine et la série, réussie ou non ;
// le chapitre gagne son étoile et sa prochaine étape
export const finish = async (session: Instance<StudySessionRow>): Promise<FinishResult> => {
  if (session.step !== 'answer_key') {
    return { error: 'not_allowed' };
  }
  const attempt = (await gradedAttempt(session))!;
  const passed = await passedOf(session, attempt);
  const outcome = outcomeOf(session.kind, passed);
  const today = parisTodayYmd();
  const values = {
    next_kind: outcome.nextKind,
    due_on: outcome.inDays === null ? null : new Date(`${addDays(today, outcome.inDays)}T00:00:00`),
  };
  const where = { student_id: session.student_id, track: session.track, chapter: session.chapter };
  const progress = await ChapterProgress.where(where).first();
  if (progress) {
    await progress.update({ ...values, stars: Math.max(progress.stars, outcome.star ?? 0) });
  } else {
    await ChapterProgress.create({
      ...where,
      ...values,
      stars: outcome.star ?? 0,
      started_at: session.started_at,
    });
  }
  const finished = await session.update({
    step: 'summary',
    finished_at: new Date(),
    day: parisToday(),
  });
  await reachRewards(finished);
  return { session: finished };
};

// Le bilan : l'étoile, la semaine, la série, la prochaine étape, la suite de la journée
export const summaryOf = async (session: StudySessionRow) => {
  const attempt = (await gradedAttempt(session))!;
  const passed = await passedOf(session, attempt);
  const outcome = outcomeOf(session.kind, passed);
  const today = parisTodayYmd();
  const [schedules, finished, rewards] = await Promise.all([
    StudySchedule.where({ student_id: session.student_id }).list(),
    StudySession.where({ student_id: session.student_id }).list(),
    Reward.where({ reached_session_id: session.id }).list(),
  ]);
  const schedule = schedules.map((s) => ({ since: toYmd(s.since), days: s.days }));
  const days = finished.filter((s) => s.finished_at && s.day).map((s) => toYmd(s.day!));
  return {
    passed: passed !== false,
    graded: attempt.score !== null,
    score: attempt.score,
    attempts: attempt.number,
    star: outcome.star,
    next: outcome.nextKind && { kind: outcome.nextKind, inDays: outcome.inDays! },
    week: weekProgress(today, schedule, days),
    streakDays: streak(today, schedule, days).days,
    sessionsToday: days.filter((d) => d === today).length,
    // les récompenses des parents que cette séance a atteintes
    rewards: rewards.map((r) => r.label),
  };
};
