import { sendProblem } from '@igojs/server';
import type { ApiHandler } from '@igojs/server';
import type { Response } from 'express';

import { studentOnly } from '../../shared/acting-user';
import { parisTodayYmd } from '../../shared/dates';
import * as dto from './chapters.dto';
import { getLessonHtml } from '../tracks/chapters.service';
import * as service from './chapters.service';

export const index: ApiHandler = async (req, res: Response<dto.ChapterList>) => {
  const student = await studentOnly(req, res);
  if (!student) {
    return;
  }
  res.json(dto.serializeList(parisTodayYmd(), await service.listChapters(student)));
};

export const show: ApiHandler<{ params: typeof dto.ChapterCode }> = async (
  req,
  res: Response<dto.Chapter>,
) => {
  const student = await studentOnly(req, res);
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
  const student = await studentOnly(req, res);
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
