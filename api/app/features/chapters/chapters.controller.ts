import { sendProblem } from '@igojs/server';
import type { ApiHandler } from '@igojs/server';
import type { Request, Response } from 'express';

import User from '../../models/User';
import { UNAUTHENTICATED } from '../../shared/authentication';
import { parisTodayYmd } from '../../shared/dates';
import * as dto from './chapters.dto';
import { getLessonHtml } from '../tracks/chapters.service';
import * as service from './chapters.service';

const studentOf = async <P>(req: Request<P>, res: Response) => {
  const user = await User.find(req.session!.userId!);
  if (!user) {
    req.session = null;
    sendProblem(res, 401, { type: UNAUTHENTICATED });
    return null;
  }
  if (user.role !== 'student') {
    sendProblem(res, 403, { type: '/problems/students-only' });
    return null;
  }
  return user;
};

export const index: ApiHandler = async (req, res: Response<dto.ChapterList>) => {
  const student = await studentOf(req, res);
  if (!student) {
    return;
  }
  res.json(dto.serializeList(parisTodayYmd(), await service.listChapters(student)));
};

export const show: ApiHandler<{ params: typeof dto.ChapterCode }> = async (
  req,
  res: Response<dto.Chapter>,
) => {
  const student = await studentOf(req, res);
  if (!student) {
    return;
  }
  const detail = await service.chapterDetail(student, req.params.code);
  if (!detail) {
    return void sendProblem(res, 404, { type: '/problems/chapter-not-found' });
  }
  res.json(dto.serialize(detail));
};
show.params = dto.ChapterCode;

// La fiche de cours, à relire hors séance
export const lesson: ApiHandler<{ params: typeof dto.ChapterCode }> = async (
  req,
  res: Response<dto.Lesson>,
) => {
  const student = await studentOf(req, res);
  if (!student) {
    return;
  }
  const html = getLessonHtml(student.track ?? '', req.params.code);
  if (!html) {
    return void sendProblem(res, 404, { type: '/problems/chapter-not-found' });
  }
  res.json({ html });
};
lesson.params = dto.ChapterCode;
