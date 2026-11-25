import { sendProblem } from '@igojs/server';
import type { ApiHandler } from '@igojs/server';
import type { Request, Response } from 'express';

import StudySession from '../../models/StudySession';
import type { StudySessionRow } from '../../models/StudySession';
import User from '../../models/User';
import { UNAUTHENTICATED } from '../../shared/authentication';
import * as dto from './study-sessions.dto';
import * as service from './study-sessions.service';

const STUDENTS_ONLY = '/problems/students-only';
const NO_ONGOING_SESSION = '/problems/no-ongoing-session';
const SESSION_NOT_FOUND = '/problems/study-session-not-found';
const CHAPTER_NOT_FOUND = '/problems/chapter-not-found';
const CHAPTER_MASTERED = '/problems/chapter-mastered';
const OTHER_SESSION_ONGOING = '/problems/other-session-ongoing';

// L'élève connecté, ou la réponse qui dit pourquoi pas
const studentOf = async <P>(req: Request<P>, res: Response) => {
  const user = await User.find(req.session!.userId!);
  if (!user) {
    req.session = null;
    sendProblem(res, 401, { type: UNAUTHENTICATED });
    return null;
  }
  if (user.role !== 'student') {
    sendProblem(res, 403, { type: STUDENTS_ONLY });
    return null;
  }
  return user;
};

const respond = async (res: Response<dto.StudySession>, session: StudySessionRow, status = 200) => {
  const described = await service.describe(session);
  if (!described) {
    return void sendProblem(res, 404, { type: CHAPTER_NOT_FOUND });
  }
  res
    .status(status)
    .json(
      dto.serialize(described.session, described.content, described.stars, described.lessonHtml),
    );
};

export const start: ApiHandler<{ body: typeof dto.StartSession }> = async (
  req,
  res: Response<dto.StudySession>,
) => {
  const student = await studentOf(req, res);
  if (!student) {
    return;
  }
  const result = await service.start(student, req.body.chapter, req.body.origin);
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
  const student = await studentOf(req, res);
  if (!student) {
    return;
  }
  const session = await service.findOngoing(student.id);
  if (!session) {
    return void sendProblem(res, 404, { type: NO_ONGOING_SESSION });
  }
  await respond(res, session);
};

export const markLessonRead: ApiHandler<{ params: typeof dto.SessionId }> = async (
  req,
  res: Response<dto.StudySession>,
) => {
  const student = await studentOf(req, res);
  if (!student) {
    return;
  }
  const session = await StudySession.find(req.params.id);
  // la séance d'un autre élève n'existe pas pour celui-ci
  if (!session || session.student_id !== student.id) {
    return void sendProblem(res, 404, { type: SESSION_NOT_FOUND });
  }
  await respond(res, await service.markLessonRead(session));
};
markLessonRead.params = dto.SessionId;
