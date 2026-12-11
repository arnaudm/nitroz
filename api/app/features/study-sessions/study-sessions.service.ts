import type { Instance } from '@igojs/db';

import Answer from '../../models/Answer';
import type { AnswerRow, AnswerValue } from '../../models/Answer';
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
import { parisToday, parisTodayYmd, toYmd } from '../../shared/dates';
import {
  getChapterContent,
  getCorrectedSheet,
  getLessonHtml,
  getWorksheetForm,
  getZoneForAi,
} from '../tracks/chapters.service';
import type { ExpectedAnswer } from '../tracks/corrected-sheet';
import { exerciseOf } from '../tracks/worksheet';
import type { Question, WorksheetForm } from '../tracks/worksheet';
import { streak, weekProgress, WORKSHEET_OF } from '../today/today.rules';
import { liftSetAside } from '../today/set-aside.service';
import {
  SET_ASIDE_AFTER_FAILURES,
  canSetAside,
  nextProgress,
  outcomeOf,
  setAsideUntil,
} from './progress.rules';
import { gradeExpressionWithAi, gradeWithAi } from './ai-grading';
import { reachRewards } from '../rewards/rewards.service';
import {
  AI_GRADED,
  MAX_ATTEMPTS,
  UNREADABLE,
  calcTargetOf,
  feedbackFor,
  gradeAnswer,
  gradeCalcAgainst,
  hintOf,
  nearMissHint,
  scoreOf,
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
export const createUnlessTaken = async <T>(create: () => Promise<T>): Promise<T | null> => {
  try {
    return await create();
  } catch (error) {
    if ((error as { code?: string } | null)?.code === 'ER_DUP_ENTRY') {
      return null;
    }
    throw error;
  }
};

// Une réponse est-elle encore celle de sa question ? Un libellé changé dit que la fiche a
// changé ; le libellé d'avant les libellés précis (US-52) vaut encore
const sameLabel = (question: Question, answer: { question_label: string }) =>
  answer.question_label === question.label || answer.question_label === question.previousLabel;

// Les réponses d'un essai pas encore validé, à part celles dont la question a changé de
// libellé : masquées, leur champ revient vide et modifiable. La lecture n'efface rien
const splitAnswers = async (attempt: AttemptRow, questions: Question[]) => {
  const answers = await Answer.where({ attempt_id: attempt.id }).list();
  if (attempt.submitted_at) {
    return { fresh: answers, stale: [] };
  }
  const byRef = new Map(questions.map((q) => [q.ref, q]));
  const isStale = (a: AnswerRow) => {
    const question = byRef.get(a.question_ref);
    return !!question && !sameLabel(question, a);
  };
  return { fresh: answers.filter((a) => !isStale(a)), stale: answers.filter(isStale) };
};

const freshAnswers = async (attempt: AttemptRow, questions: Question[]) =>
  (await splitAnswers(attempt, questions)).fresh;

// À la première correction, l'essai suivant reprend toutes les réponses : les justes
// verrouillées, les autres à reprendre. Des corrections arrivent ensemble (« Valider mes
// corrections » envoie ce qui attendait) : l'essai est créé une fois, et chacune complète
// ce qui manque à la copie sans écraser ce qu'une autre y a déjà écrit. Une réponse dont
// la question a changé de libellé n'est pas reprise.
const ensureDraft = async (session: StudySessionRow, graded: AttemptRow, questions: Question[]) => {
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
  // une réponse masquée de la copie y reste : l'élève la remplacera en répondant
  const copied = new Set(
    (await Answer.where({ attempt_id: draft.id }).list()).map((a) => a.question_ref),
  );
  const byRef = new Map(questions.map((q) => [q.ref, q]));
  for (const answer of await Answer.where({ attempt_id: graded.id }).list()) {
    const question = byRef.get(answer.question_ref);
    if (copied.has(answer.question_ref) || (question && !sameLabel(question, answer))) {
      continue;
    }
    await createUnlessTaken(() =>
      Answer.create({
        attempt_id: draft.id,
        question_ref: answer.question_ref,
        question_label: question?.label ?? answer.question_label,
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
    const answers = await freshAnswers(attempt, form?.questions ?? []);
    worksheet = form && {
      number: session.worksheet,
      attempt: attempt.number,
      html: form.html,
      questions: form.questions,
      answers: Object.fromEntries(answers.map((a) => [a.question_ref, a.value])),
      locked: answers.filter((a) => a.graded_by === 'carried_over').map((a) => a.question_ref),
      calculator: form.calculator,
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
    const shown = pending ? await freshAnswers(pending, form.questions) : answers;
    // une question dont le libellé a changé depuis la correction : ni sa note ni sa
    // réponse ne la suivent, elle se refait
    const questionOf = new Map(form.questions.map((q) => [q.ref, q]));
    const changed = new Set(
      answers
        .filter((a) => {
          const question = questionOf.get(a.question_ref);
          return question && !sameLabel(question, a);
        })
        .map((a) => a.question_ref),
    );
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
      answers: Object.fromEntries(
        shown.filter((a) => !changed.has(a.question_ref)).map((a) => [a.question_ref, a.value]),
      ),
      locked: [],
      calculator: form.calculator,
    };
    const marks = Object.fromEntries(
      answers.map((a) => [a.question_ref, changed.has(a.question_ref) ? null : a.correct]),
    );
    const toRedo = form.questions.filter((q) => marks[q.ref] === false);
    const feedback: Record<string, string> = Object.fromEntries(
      toRedo.flatMap((q) => {
        const answer = answers.find((a) => a.question_ref === q.ref);
        const exercise =
          answer?.graded_by === 'ai'
            ? getZoneForAi(session.track, session.chapter, session.worksheet, q)
            : null;
        const shownFeedback = feedbackFor(q, answer, form.questions, exercise);
        return shownFeedback ? [[q.ref, shownFeedback]] : [];
      }),
    );
    const canRetry = session.step === 'result' && toRedo.length > 0 && graded.number < MAX_ATTEMPTS;
    const hints = hintsOf(form, toRedo, feedback, graded.number);
    result = {
      score: graded.score,
      passed: await passedOf(session, graded),
      attempt: graded.number,
      // les questions à revoir de l'essai d'avant, justes à celui-ci
      improved: previous ? wasWrong.filter((ref) => marks[ref] === true).length : null,
      marks,
      hints: hints.questions,
      exerciseHints: hints.exercises,
      feedback,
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

// L'aide des questions à revoir sans retour de la correction : sous une question, son
// propre indice (::: indice ex1-c) ; sous l'exercice, s'il lui reste une question sans
// indice, celui de l'exercice ou l'indice générique de la première
export const hintsOf = (
  form: WorksheetForm,
  toRedo: Question[],
  feedback: Record<string, string>,
  attempt: number,
) => {
  const questions: Record<string, string> = {};
  const exercises: Record<number, string> = {};
  for (const q of toRedo) {
    if (feedback[q.ref]) {
      continue;
    }
    const own = form.questionHints?.[q.ref];
    if (own?.length) {
      questions[q.ref] = hintOf(q, own, attempt);
    } else {
      exercises[exerciseOf(q)] ??= hintOf(q, form.hints[exerciseOf(q)], attempt);
    }
  }
  return { questions, exercises };
};

export const filled = (question: Question, value: AnswerValue | null | undefined) =>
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
    const n = exerciseOf(q);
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

export const fits = (question: Question, value: AnswerValue) =>
  question.kind === 'check'
    ? Array.isArray(value) &&
      value.every((i) => i < question.options!) &&
      new Set(value).size === value.length
    : typeof value === 'string';

export type AnswerResult =
  | { ok: true }
  | { error: 'not_worksheet' | 'unknown_question' | 'invalid' | 'single_choice' | 'locked' };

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
  if (question.single && Array.isArray(value) && value.length > 1) {
    return { error: 'single_choice' };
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
    attempt = await ensureDraft(session, graded, formOf(session)?.questions ?? []);
  }
  let existing = await Answer.where({ attempt_id: attempt.id, question_ref: ref }).first();
  if (existing && !sameLabel(question, existing)) {
    // la question a changé depuis cette réponse : elle repart de zéro
    await existing.delete();
    existing = null;
  }
  if (existing?.graded_by === 'carried_over') {
    return { error: 'locked' };
  }
  if (existing) {
    await existing.update({ value, question_label: question.label });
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

// La correction d'une ligne de vrai/faux : hors note quand la ligne est vraie, à revoir
// quand elle est fausse et vide ; undefined : l'IA la corrige comme une rédaction
const gradeRowCorrection = async (
  attempt: AttemptRow,
  question: Question,
  row: Instance<AnswerRow> | undefined,
) => {
  if (question.rowCorrection?.outOfScore) {
    await row?.update({ correct: null, graded_by: null, feedback: null });
    return null;
  }
  if (row && filled(question, row.value)) {
    return undefined;
  }
  const values = { correct: false, graded_by: 'rule' as const, feedback: null };
  if (row) {
    await row.update(values);
    return false;
  }
  const created = await createUnlessTaken(() =>
    Answer.create({
      attempt_id: attempt.id,
      question_ref: question.ref,
      question_label: question.label,
      value: '',
      ...values,
    }),
  );
  if (!created) {
    // une validation simultanée vient de la créer
    await (
      await Answer.where({ attempt_id: attempt.id, question_ref: question.ref }).first()
    )?.update(values);
  }
  return false;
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
  const { fresh, stale } = await splitAnswers(attempt, form?.questions ?? []);
  const rows = new Map(fresh.map((a) => [a.question_ref, a]));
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
  // les réponses masquées, d'une question qui a changé, sont supprimées avant la correction
  await Promise.all(stale.map((a) => a.delete()));
  // Correction par règle : juste, à revoir, ou hors note ; les justes gardées restent justes.
  // Les rédactions et les calculs passent par l'IA.
  const results = await Promise.all(
    (form?.questions ?? []).map(async (question): Promise<boolean | null> => {
      const row = rows.get(question.ref);
      if (row?.graded_by === 'carried_over') {
        return true;
      }
      if (question.rowCorrection) {
        const rowGrade = await gradeRowCorrection(attempt, question, row);
        if (rowGrade !== undefined) {
          return rowGrade;
        }
      }
      if (!row || !filled(question, row.value)) {
        return null;
      }
      if (AI_GRADED.has(question.kind)) {
        const byRule =
          question.kind === 'calc'
            ? gradeCalcAgainst(calcTargetOf(question), String(row.value))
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
    // l'autre s'arrête sans rien perdre : terminée si son issue est acquise, sinon abandonnée
    if (!(await settle(ongoing))) {
      await ongoing.update({ abandoned_at: new Date() });
    }
  }
  // l'élève revient de lui-même sur un chapitre mis de côté (US-62) : il n'y est plus
  if (progress?.set_aside_at) {
    await liftSetAside(progress, parisTodayYmd());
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
  | {
      html: string;
      expected: Record<string, ExpectedAnswer>;
      toReview: { ref: string; label: string }[];
    }
  | { error: 'forbidden' | 'missing' };

// La feuille corrigée : l'explication sous chaque exercice, la réponse attendue de chaque
// question, et un rappel des questions à revoir du dernier essai
export const answerKey = async (session: StudySessionRow): Promise<AnswerKeyResult> => {
  if (!(await answerKeyOpen(session))) {
    return { error: 'forbidden' };
  }
  const sheet = getCorrectedSheet(session.track, session.chapter, session.worksheet as 1 | 2, {
    forStudent: true,
  });
  if (!sheet) {
    return { error: 'missing' };
  }
  const attempt = (await gradedAttempt(session))!;
  const toReview = (await Answer.where({ attempt_id: attempt.id, correct: false }).list()).map(
    (a) => ({ ref: a.question_ref, label: a.question_label }),
  );
  return { html: sheet.html, expected: sheet.expected, toReview };
};

const finishedCount = async (studentId: number) =>
  (await StudySession.where({ student_id: studentId }).list()).filter((s) => s.finished_at).length;

// Les séances du chapitre, de la plus récente à la plus ancienne, perdues d'affilée :
// trois de suite et le site met le chapitre de côté sans demander (US-62)
const failedInARow = async (session: StudySessionRow) => {
  const done = (
    await StudySession.where({
      student_id: session.student_id,
      track: session.track,
      chapter: session.chapter,
    }).list()
  )
    .filter((s) => s.finished_at)
    .toSorted((a, b) => b.finished_at!.getTime() - a.finished_at!.getTime());
  let failed = 0;
  for (const past of done) {
    const attempt = await gradedAttempt(past);
    if (!attempt || (await passedOf(past, attempt)) !== false) {
      break;
    }
    failed++;
  }
  return failed;
};

export type SetAsideResult = { session: Instance<StudySessionRow> } | { error: 'not_allowed' };

// « J'y reviens plus tard » au bilan : le chapitre sort des séances du jour. Refusé
// ailleurs qu'au bilan d'une feuille 1 perdue au 3e essai.
export const setAsideChapter = async (
  session: Instance<StudySessionRow>,
): Promise<SetAsideResult> => {
  const attempt = await gradedAttempt(session);
  if (session.step !== 'summary' || !attempt) {
    return { error: 'not_allowed' };
  }
  const passed = await passedOf(session, attempt);
  if (!canSetAside(session.kind, passed, attempt.number)) {
    return { error: 'not_allowed' };
  }
  // un bilan resté ouvert dans un onglet ne met pas de côté un chapitre qui a avancé depuis
  const progress = await ChapterProgress.where({
    student_id: session.student_id,
    track: session.track,
    chapter: session.chapter,
  }).first();
  if (progress?.next_kind !== 'retry') {
    return { error: 'not_allowed' };
  }
  await setAside(session);
  return { session };
};

// Rejouable sans effet : une marque déjà posée n'est pas repoussée
export const setAside = async (session: StudySessionRow) => {
  const where = { student_id: session.student_id, track: session.track, chapter: session.chapter };
  const progress = await ChapterProgress.where(where).first();
  if (!progress || progress.set_aside_at) {
    return;
  }
  const today = parisTodayYmd();
  await progress.update({
    set_aside_at: parisToday(),
    set_aside_after: await finishedCount(session.student_id),
    // le mois au bout duquel il revient quoi qu'il arrive : une borne en jours est une date
    due_on: new Date(`${setAsideUntil(today)}T00:00:00`),
  });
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
  const where = { student_id: session.student_id, track: session.track, chapter: session.chapter };
  const progress = await ChapterProgress.where(where).first();
  const next = nextProgress(progress?.stars ?? 0, session.kind, passed, parisTodayYmd());
  const values = {
    stars: next.stars,
    next_kind: next.nextKind,
    due_on: next.dueOn === null ? null : new Date(`${next.dueOn}T00:00:00`),
    // l'élève est revenu sur le chapitre : il n'est plus de côté, et un nouvel échec
    // reproposera le choix plutôt que de prolonger l'ancienne mise de côté
    set_aside_at: null,
    set_aside_after: null,
  };
  if (progress) {
    await progress.update(values);
  } else {
    await ChapterProgress.create({ ...where, ...values, started_at: session.started_at });
  }
  const finished = await session.update({
    step: 'summary',
    finished_at: new Date(),
    day: parisToday(),
  });
  // trois séances perdues d'affilée : le chapitre passe de côté sans qu'on le demande
  if (
    canSetAside(session.kind, passed, attempt.number) &&
    (await failedInARow(finished)) >= SET_ASIDE_AFTER_FAILURES
  ) {
    await setAside(finished);
  }
  await reachRewards(finished);
  return { session: finished };
};

// Une feuille réussie, ou validée au 3e essai, se termine comme au bilan : l'étoile reste gagnée
const settle = async (session: Instance<StudySessionRow>) => {
  const opened = session.step === 'answer_key' ? { session } : await openAnswerKey(session);
  if ('error' in opened) {
    return false;
  }
  return 'session' in (await finish(opened.session));
};

export type SetAsideState = 'offer' | 'done' | 'forced' | null;

// Ce que le bilan propose sur un chapitre qui résiste (US-62) : le choix, le mot qui suit
// le choix fait, ou la mise de côté que le site a prise lui-même
const setAsideState = async (
  session: StudySessionRow,
  passed: boolean | null,
  attempts: number,
): Promise<SetAsideState> => {
  if (!canSetAside(session.kind, passed, attempts)) {
    return null;
  }
  const progress = await ChapterProgress.where({
    student_id: session.student_id,
    track: session.track,
    chapter: session.chapter,
  }).first();
  if (!progress?.set_aside_at) {
    return 'offer';
  }
  return (await failedInARow(session)) >= SET_ASIDE_AFTER_FAILURES ? 'forced' : 'done';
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
    setAside: await setAsideState(session, passed, attempt.number),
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
