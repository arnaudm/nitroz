import type { Instance } from '@igojs/db';

import ChapterProgress from '../../models/ChapterProgress';
import Placement from '../../models/Placement';
import type { PlacementRow, RaisedChapter } from '../../models/Placement';
import PlacementAnswer from '../../models/PlacementAnswer';
import type { AnswerValue } from '../../models/Answer';
import type { UserRow } from '../../models/User';
import { gradeAnswer, UNREADABLE } from '../study-sessions/grading';
import { createUnlessTaken, fits } from '../study-sessions/study-sessions.service';
import { getChapterContent } from '../tracks/chapters.service';
import { getTrack, SUBJECTS } from '../tracks/tracks.service';
import type { SubjectCode, Subject } from '../tracks/tracks.service';
import { getPlacementSheet, subjectsWithPlacement } from './placement.content';
import type { PlacementExercise } from './placement.content';
import { pickNewChapter } from '../today/today.rules';
import { liftChapters, raisedChapters } from './placement.rules';

export interface SavedAnswer {
  ref: string;
  value: AnswerValue | null;
  ms: number | null;
}

const rowsOf = (student: Instance<UserRow>) =>
  PlacementAnswer.where({ student_id: student.id, track: student.track ?? '' }).list();

const placementsOf = (student: Instance<UserRow>) =>
  Placement.where({ student_id: student.id, track: student.track ?? '' }).list();

// La matière dont le bilan est à passer : la première du parcours qui en a un et ne l'a
// pas terminé. Un bilan ne s'impose que tant que l'élève n'a pas travaillé la matière :
// celui qui a déjà commencé n'est jamais relancé (US-59).
export const subjectToPlace = async (student: Instance<UserRow>): Promise<SubjectCode | null> => {
  const track = student.track ?? '';
  const withPlacement = subjectsWithPlacement(track);
  if (withPlacement.length === 0) {
    return null;
  }
  const done = new Set(
    (await placementsOf(student)).filter((p) => p.finished_at).map((p) => p.subject),
  );
  const candidates = withPlacement.filter((code) => !done.has(code));
  if (candidates.length === 0) {
    return null;
  }
  const subjects = getTrack(track)?.subjects ?? [];
  const started = new Set(
    (await ChapterProgress.where({ student_id: student.id, track }).list()).map((p) => p.chapter),
  );
  const worked = (code: SubjectCode) =>
    (subjects.find((s) => s.code === code)?.chapters ?? []).some((c) => started.has(c.code));
  return candidates.find((code) => !worked(code)) ?? null;
};

export interface PlacementView {
  subject: SubjectCode;
  title: string;
  introHtml: string;
  exercises: PlacementExercise[];
  // les exercices déjà enregistrés : on reprend au premier qui manque
  done: number[];
}

export const view = async (student: Instance<UserRow>): Promise<PlacementView | null> => {
  const subject = await subjectToPlace(student);
  const sheet = subject && getPlacementSheet(student.track ?? '', subject);
  if (!subject || !sheet) {
    return null;
  }
  const answered = (await rowsOf(student)).filter((a) => a.subject === subject);
  return {
    subject,
    title: sheet.title,
    introHtml: sheet.introHtml,
    exercises: sheet.exercises,
    done: [...new Set(answered.map((a) => a.exercise))].toSorted((a, b) => a - b),
  };
};

export type SaveResult = { ok: true } | { error: 'no_placement' | 'unknown_exercise' | 'invalid' };

// Les réponses d'un exercice, enregistrées en une fois : une ligne par question présentée,
// même laissée vide, pour savoir où reprendre. La correction a lieu ici, par la règle
// seule — le bilan n'appelle jamais l'IA.
export const saveExercise = async (
  student: Instance<UserRow>,
  number: number,
  answers: SavedAnswer[],
): Promise<SaveResult> => {
  const subject = await subjectToPlace(student);
  const sheet = subject && getPlacementSheet(student.track ?? '', subject);
  if (!subject || !sheet) {
    return { error: 'no_placement' };
  }
  const exercise = sheet.exercises.find((e) => e.number === number);
  if (!exercise) {
    return { error: 'unknown_exercise' };
  }
  const questions = new Map(exercise.questions.map((q) => [q.ref, q]));
  for (const answer of answers) {
    const question = questions.get(answer.ref);
    if (!question || (answer.value !== null && !fits(question, answer.value))) {
      return { error: 'invalid' };
    }
  }

  const track = student.track ?? '';
  const where = { student_id: student.id, track, subject };
  await createUnlessTaken(() => Placement.create({ ...where, raised: null }));
  const given = new Map(answers.map((a) => [a.ref, a]));
  for (const question of exercise.questions) {
    const answer = given.get(question.ref);
    const value = answer?.value ?? null;
    const graded = value === null ? null : gradeAnswer(question, value);
    const row = {
      ...where,
      question_id: question.ref.replace(/^.*-f\d-/, ''),
      exercise: number,
      value,
      // une expression que la règle ne sait pas lire n'est pas corrigée : le bilan
      // n'appelle pas l'IA, et une question non corrigée ne remonte rien
      correct: graded === UNREADABLE ? null : graded,
      response_ms: answer?.ms ?? null,
    };
    const existing = await PlacementAnswer.where({
      ...where,
      question_id: row.question_id,
    }).first();
    await (existing ? existing.update(row) : PlacementAnswer.create(row));
  }
  return { ok: true };
};

export type FinishResult =
  | { raised: RaisedChapter[]; subject: SubjectCode }
  | { error: 'no_placement' | 'incomplete' };

// La fin du bilan : les chapitres remontés sont figés, pour que l'ordre ne change plus si
// le corrigé est réécrit au déploiement suivant.
export const finish = async (student: Instance<UserRow>): Promise<FinishResult> => {
  const subject = await subjectToPlace(student);
  const sheet = subject && getPlacementSheet(student.track ?? '', subject);
  const answers = subject ? (await rowsOf(student)).filter((a) => a.subject === subject) : [];
  const seen = new Set(answers.map((a) => a.exercise));
  // Deux onglets finissent le même bilan : le second ne trouve plus rien à finir — soit
  // aucune matière à placer, soit la suivante, intacte. Il rejoue ce que le premier a figé
  // plutôt que de répondre une erreur sur un bilan bel et bien terminé.
  if (!subject || !sheet || seen.size === 0) {
    const last = await Placement.where({ student_id: student.id, track: student.track ?? '' })
      .where('finished_at IS NOT NULL')
      .order('finished_at desc')
      .first();
    if (last) {
      return { raised: last.raised ?? [], subject: last.subject as SubjectCode };
    }
    return subject && sheet ? { error: 'incomplete' } : { error: 'no_placement' };
  }
  if (sheet.exercises.some((e) => !seen.has(e.number))) {
    return { error: 'incomplete' };
  }
  const raised = raisedChapters(
    sheet.exercises,
    answers.map((a) => ({
      exercise: a.exercise,
      correct: a.correct,
      responseMs: a.response_ms,
      // des cases cochées ne se tapent pas : seule une saisie au clavier porte un coût
      typed: typeof a.value === 'string' ? a.value : null,
    })),
  );
  const row = await Placement.where({
    student_id: student.id,
    track: student.track ?? '',
    subject,
  }).first();
  await row?.update({ raised, finished_at: new Date() });
  return { raised, subject };
};

// Les chapitres remontés par les bilans terminés, par matière
const raisedBySubject = async (student: Instance<UserRow>) => {
  const bySubject = new Map<string, string[]>();
  for (const placement of await placementsOf(student)) {
    if (placement.finished_at && placement.raised?.length) {
      bySubject.set(
        placement.subject,
        placement.raised.map((r) => r.chapter),
      );
    }
  }
  return bySubject;
};

// Les matières du parcours, les chapitres remontés par le bilan en tête et les chapitres
// de rattrapage qu'il n'a pas remontés retirés. C'est le seul point d'entrée : les règles
// qui choisissent un chapitre lisent ce catalogue.
export const orderedSubjects = async (student: Instance<UserRow>): Promise<Subject[]> => {
  const track = student.track ?? '';
  const subjects = getTrack(track)?.subjects ?? [];
  const [raised, progress] = await Promise.all([
    raisedBySubject(student),
    ChapterProgress.where({ student_id: student.id, track }).list(),
  ]);
  return liftChapters(subjects, raised, new Set(progress.map((p) => p.chapter)));
};

// Ce que le bilan a trouvé, dit au parent sans jugement sur l'enfant (US-59) : ce qui est
// à revoir, et ce qui est juste mais pas encore automatique. Jamais un temps en secondes.
const SAID: Record<RaisedChapter['cause'], string> = {
  missed: 'à revoir',
  slow: 'juste, mais pas encore automatique',
};

export interface PlacementForParent {
  subject: string;
  subjectName: string;
  at: Date;
  // les chapitres mis en tête du parcours, dans l'ordre où ils y passent
  raised: { chapter: string; said: string }[];
}

// Ce que le parent voit d'un bilan passé (suivi complet seulement)
export const forParent = async (
  studentId: number,
  track: string,
): Promise<PlacementForParent[]> => {
  const names = new Map(SUBJECTS.map((s) => [s.code as string, s.name]));
  const subjects = getTrack(track)?.subjects ?? [];
  const placements = await Placement.where({ student_id: studentId, track }).list();
  return placements
    .filter((p): p is typeof p & { finished_at: Date } => !!p.finished_at)
    .map((p) => {
      // dans l'ordre où l'élève les rencontrera, celui de sa matière, pas celui des
      // exercices du bilan
      const order = (subjects.find((s) => s.code === p.subject)?.chapters ?? []).map((c) => c.code);
      return {
        subject: p.subject,
        subjectName: names.get(p.subject) ?? p.subject,
        at: p.finished_at,
        raised: (p.raised ?? [])
          .map((r) => ({ chapter: r.chapter, said: SAID[r.cause] }))
          .toSorted((a, b) => order.indexOf(a.chapter) - order.indexOf(b.chapter)),
      };
    });
};

export type { PlacementRow };

// Le chapitre par lequel commencer, une fois le bilan passé : celui que l'accueil
// proposera, calculé sur le catalogue réordonné.
export const firstChapter = async (student: Instance<UserRow>, subject?: SubjectCode) => {
  const track = student.track ?? '';
  const all = await orderedSubjects(student);
  // Le bilan répond pour sa matière : il annonce un de ses chapitres, pas celui d'une autre.
  const subjects = subject ? all.filter((s) => s.code === subject) : all;
  const started = new Set(
    (await ChapterProgress.where({ student_id: student.id, track }).list()).map((p) => p.chapter),
  );
  const code = pickNewChapter(subjects, started, new Set());
  const content = code && getChapterContent(track, code);
  return content
    ? {
        code: content.code,
        title: content.title,
        subject: content.subject,
        subjectName: content.subjectName,
      }
    : null;
};
