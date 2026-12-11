import { sendProblem } from '@igojs/server';
import type { ApiHandler } from '@igojs/server';
import type { Response } from 'express';

import StudySession from '../../models/StudySession';
import type { StudySessionRow } from '../../models/StudySession';
import { studentOnly } from '../../shared/acting-user';
import { subjectToPlace } from '../placement/placement.service';
import { getChapterContent } from '../tracks/chapters.service';
import * as dto from './study-sessions.dto';
import * as service from './study-sessions.service';

const NO_ONGOING_SESSION = '/problems/no-ongoing-session';
const SESSION_NOT_FOUND = '/problems/study-session-not-found';
const CHAPTER_NOT_FOUND = '/problems/chapter-not-found';
const CHAPTER_MASTERED = '/problems/chapter-mastered';
const OTHER_SESSION_ONGOING = '/problems/other-session-ongoing';
const NOT_AT_WORKSHEET = '/problems/not-at-worksheet';
const UNKNOWN_QUESTION = '/problems/unknown-question';
const MISSING_ANSWERS = '/problems/missing-answers';
// deux options cochées dans un choix unique (○ et ●)
const SINGLE_CHOICE = '/problems/single-choice';
// une autre séance a été lancée ailleurs : celle-ci est arrêtée
const SESSION_STOPPED = '/problems/study-session-stopped';
// le bilan d'entrée de la matière n'est pas passé : il ne se saute pas (US-59)
const PLACEMENT_FIRST = '/problems/placement-first';
// « plus tard » hors du bilan d'une feuille 1 perdue au 3e essai (US-62)
const SET_ASIDE_NOT_ALLOWED = '/problems/set-aside-not-allowed';

// L'élève connecté, ou la réponse qui dit pourquoi pas
const respond = async (res: Response<dto.StudySession>, session: StudySessionRow, status = 200) => {
  const described = await service.describe(session);
  if (!described) {
    return void sendProblem(res, 404, { type: CHAPTER_NOT_FOUND });
  }
  res
    .status(status)
    .json(
      dto.serialize(
        described.session,
        described.content,
        described.stars,
        described.lessonHtml,
        described.worksheet,
        described.result,
        described.summary,
      ),
    );
};

export const start: ApiHandler<{ body: typeof dto.StartSession }> = async (
  req,
  res: Response<dto.StudySession>,
) => {
  const student = await studentOnly(req, res);
  if (!student) {
    return;
  }
  // Le bilan d'entrée passe avant toute séance de sa matière, d'où qu'on la lance :
  // « Aujourd'hui », la liste des matières ou celle des chapitres.
  const toPlace = await subjectToPlace(student);
  const subject = getChapterContent(student.track ?? '', req.body.chapter)?.subject;
  if (toPlace && toPlace === subject) {
    return void sendProblem(res, 409, { type: PLACEMENT_FIRST });
  }
  const result = await service.start(student, req.body.chapter, req.body.origin, req.body.replace);
  if ('error' in result) {
    const problems = {
      not_found: [404, CHAPTER_NOT_FOUND],
      mastered: [409, CHAPTER_MASTERED],
      other_ongoing: [409, OTHER_SESSION_ONGOING],
    } as const;
    const [status, type] = problems[result.error];
    return void sendProblem(res, status, { type });
  }
  await respond(res, result.session, 201);
};
start.body = dto.StartSession;

export const current: ApiHandler = async (req, res: Response<dto.StudySession>) => {
  const student = await studentOnly(req, res);
  if (!student) {
    return;
  }
  const session = await service.findOngoing(student.id);
  if (!session) {
    return void sendProblem(res, 404, { type: NO_ONGOING_SESSION });
  }
  await respond(res, session);
};

// Le bilan de la dernière séance terminée sur un chapitre
export const lastFinished: ApiHandler<{ query: typeof dto.LastFinishedQuery }> = async (
  req,
  res: Response<dto.StudySession>,
) => {
  const student = await studentOnly(req, res);
  if (!student) {
    return;
  }
  const session = await service.findLastFinished(student.id, req.query.chapter);
  if (!session) {
    return void sendProblem(res, 404, { type: SESSION_NOT_FOUND });
  }
  await respond(res, session);
};
lastFinished.query = dto.LastFinishedQuery;

// La séance de l'élève, en cours ; celle d'un autre élève n'existe pas pour lui. Une
// séance arrêtée ailleurs le dit : rien ne s'y enregistre plus.
const ownOngoing = async (studentId: number, id: number, res: Response) => {
  const session = await StudySession.find(id);
  if (!session || session.student_id !== studentId || session.finished_at) {
    sendProblem(res, 404, { type: SESSION_NOT_FOUND });
    return null;
  }
  if (session.abandoned_at) {
    sendProblem(res, 409, {
      type: SESSION_STOPPED,
      detail: 'Cette séance a été arrêtée : tu en as lancé une autre.',
    });
    return null;
  }
  return session;
};

export const markLessonRead: ApiHandler<{ params: typeof dto.SessionId }> = async (
  req,
  res: Response<dto.StudySession>,
) => {
  const student = await studentOnly(req, res);
  if (!student) {
    return;
  }
  const session = await ownOngoing(student.id, req.params.id, res);
  if (!session) {
    return;
  }
  await respond(res, await service.markLessonRead(session));
};
markLessonRead.params = dto.SessionId;

export const saveAnswer: ApiHandler<{
  params: typeof dto.AnswerParams;
  body: typeof dto.SaveAnswer;
}> = async (req, res) => {
  const student = await studentOnly(req, res);
  if (!student) {
    return;
  }
  const session = await ownOngoing(student.id, req.params.id, res);
  if (!session) {
    return;
  }
  const result = await service.saveAnswer(session, req.params.ref, req.body.value);
  if ('error' in result) {
    const problems = {
      not_worksheet: [409, NOT_AT_WORKSHEET],
      locked: [409, '/problems/answer-locked'],
      unknown_question: [404, UNKNOWN_QUESTION],
      invalid: [400, 'urn:igo:validation-failed'],
      single_choice: [400, SINGLE_CHOICE],
    } as const;
    const [status, type] = problems[result.error];
    return void sendProblem(res, status, { type });
  }
  res.status(204).end();
};
saveAnswer.params = dto.AnswerParams;
saveAnswer.body = dto.SaveAnswer;

export const submit: ApiHandler<{ params: typeof dto.SessionId }> = async (
  req,
  res: Response<dto.StudySession>,
) => {
  const student = await studentOnly(req, res);
  if (!student) {
    return;
  }
  const session = await ownOngoing(student.id, req.params.id, res);
  if (!session) {
    return;
  }
  const result = await service.submitWorksheet(session);
  if ('error' in result) {
    return void sendProblem(res, 409, { type: NOT_AT_WORKSHEET });
  }
  if ('missing' in result) {
    return void sendProblem(res, 400, {
      type: MISSING_ANSWERS,
      errors: result.missing.map((ref) => ({
        path: ref,
        code: 'missing',
        message: 'Une réponse manque ici.',
      })),
    });
  }
  await respond(res, result.session);
};
submit.params = dto.SessionId;

// Une étape qui suit le résultat : le corrigé, puis la fin de la séance
const afterResult =
  (move: typeof service.openAnswerKey): ApiHandler<{ params: typeof dto.SessionId }> =>
  async (req, res: Response<dto.StudySession>) => {
    const student = await studentOnly(req, res);
    if (!student) {
      return;
    }
    const session = await ownOngoing(student.id, req.params.id, res);
    if (!session) {
      return;
    }
    const result = await move(session);
    if ('error' in result) {
      return void sendProblem(res, 409, { type: '/problems/step-not-allowed' });
    }
    await respond(res, result.session);
  };

// Le corrigé n'est ouvert qu'après la réussite ou le 3e essai : avant, 409
export const openAnswerKey = afterResult(service.openAnswerKey);
openAnswerKey.params = dto.SessionId;

// Une séance de l'élève, en cours ou terminée ; celle d'un autre élève n'existe pas pour lui
const own = async (studentId: number, id: number) => {
  const session = await StudySession.find(id);
  return session && session.student_id === studentId ? session : null;
};

export const show: ApiHandler<{ params: typeof dto.SessionId }> = async (
  req,
  res: Response<dto.StudySession>,
) => {
  const student = await studentOnly(req, res);
  if (!student) {
    return;
  }
  const session = await own(student.id, req.params.id);
  if (!session) {
    return void sendProblem(res, 404, { type: SESSION_NOT_FOUND });
  }
  await respond(res, session);
};
show.params = dto.SessionId;

// Le corrigé : 403 avant la réussite ou le 3e essai
export const answerKey: ApiHandler<{ params: typeof dto.SessionId }> = async (
  req,
  res: Response<dto.AnswerKey>,
) => {
  const student = await studentOnly(req, res);
  if (!student) {
    return;
  }
  const session = await own(student.id, req.params.id);
  if (!session) {
    return void sendProblem(res, 404, { type: SESSION_NOT_FOUND });
  }
  const result = await service.answerKey(session);
  if ('error' in result) {
    return void (result.error === 'forbidden'
      ? sendProblem(res, 403, { type: '/problems/answer-key-not-yet' })
      : sendProblem(res, 404, { type: '/problems/answer-key-missing' }));
  }
  res.json(result);
};
answerKey.params = dto.SessionId;

export const finish = afterResult(service.finish);
finish.params = dto.SessionId;

export const setAside: ApiHandler<{ params: typeof dto.SessionId }> = async (
  req,
  res: Response<dto.StudySession>,
) => {
  const student = await studentOnly(req, res);
  if (!student) {
    return;
  }
  const session = await own(student.id, req.params.id);
  if (!session) {
    return void sendProblem(res, 404, { type: SESSION_NOT_FOUND });
  }
  const result = await service.setAsideChapter(session);
  if ('error' in result) {
    return void sendProblem(res, 409, { type: SET_ASIDE_NOT_ALLOWED });
  }
  await respond(res, result.session);
};
setAside.params = dto.SessionId;
