import fs from 'node:fs/promises';

import { sendProblem } from '@igojs/server';
import type { ApiHandler } from '@igojs/server';
import type { Request, Response } from 'express';

import User from '../../models/User';
import { UNAUTHENTICATED } from '../../shared/authentication';
import { answerKeyPdfPath, PRINTABLE, printablePath } from '../chapters/chapters.service';
import { questionView } from '../study-sessions/study-sessions.dto';
import { getChapterContent, getCorrectedSheet, getLessonHtml } from '../tracks/chapters.service';
import * as dto from './family.dto';
import * as service from './family.service';
import { accessTo } from './family.service';

const FOLLOWERS_ONLY = '/problems/followers-only';
const CONFUSION_NOT_FOUND = '/problems/confusion-not-found';
const NOT_FOLLOWED = '/problems/not-followed';
const CHAPTER_NOT_STARTED = '/problems/chapter-not-started';
const FULL_ACCESS_ONLY = '/problems/full-access-only';
const ANSWER_KEY_NOT_YET = '/problems/answer-key-not-yet';
const ANSWER_KEY_PDF_NOT_FOUND = '/problems/answer-key-pdf-not-found';

export const show: ApiHandler = async (req, res: Response<dto.Family>) => {
  const user = await User.find(req.session!.userId!);
  if (!user) {
    req.session = null;
    return void sendProblem(res, 401, { type: UNAUTHENTICATED });
  }
  if (user.role !== 'follower') {
    return void sendProblem(res, 403, { type: FOLLOWERS_ONLY });
  }
  res.json(dto.serialize(await service.getFamily(user)));
};

export const markConfusionSeen: ApiHandler<{ params: typeof dto.ConfusionParams }> = async (
  req,
  res,
) => {
  const user = await User.find(req.session!.userId!);
  if (!user) {
    req.session = null;
    return void sendProblem(res, 401, { type: UNAUTHENTICATED });
  }
  if (user.role !== 'follower') {
    return void sendProblem(res, 403, { type: FOLLOWERS_ONLY });
  }
  const result = await service.markConfusionSeen(user, req.params.id);
  if ('error' in result) {
    return void (result.error === 'not_found'
      ? sendProblem(res, 404, { type: CONFUSION_NOT_FOUND })
      : sendProblem(res, 403, { type: NOT_FOLLOWED }));
  }
  res.status(204).end();
};
markConfusionSeen.params = dto.ConfusionParams;

// Un élève que l'adulte suit, quel que soit son niveau
const followedStudent = async <P extends { id: number }>(req: Request<P>, res: Response) => {
  const user = await User.find(req.session!.userId!);
  if (!user) {
    req.session = null;
    sendProblem(res, 401, { type: UNAUTHENTICATED });
    return null;
  }
  const access = user.role === 'follower' ? await accessTo(user.id, req.params.id) : null;
  const student = access ? await User.find(req.params.id) : null;
  if (!student) {
    sendProblem(res, 403, { type: NOT_FOLLOWED });
    return null;
  }
  return student;
};

// La feuille corrigée, version adulte : sans réponse de l'élève
const adultAnswerKey = (track: string, code: string, worksheet: 1 | 2) => {
  const sheet = getCorrectedSheet(track, code, worksheet, { forStudent: false });
  return (
    sheet && {
      html: sheet.html,
      questions: sheet.form.questions.map(questionView),
      calculator: sheet.form.calculator,
      expected: sheet.expected,
    }
  );
};

export const chapter: ApiHandler<{ params: typeof dto.ChapterParams }> = async (
  req,
  res: Response<dto.AdultChapter>,
) => {
  const student = await followedStudent(req, res);
  if (!student) {
    return;
  }
  const code = req.params.code;
  const started = await service.startedChapter(student, code);
  const content = started && getChapterContent(started.track, code);
  if (!started || !content) {
    return void sendProblem(res, 404, { type: CHAPTER_NOT_STARTED });
  }
  const done = await service.doneWorksheets(student, code);
  const pdfs = Object.entries(PRINTABLE)
    .filter(([name]) => printablePath(started.track, code, name))
    .map(([name, label]) => ({
      label,
      url: `/api/tracks/${started.track}/chapters/${code}/pdf/${name}`,
    }));
  res.json({
    student: { id: student.id, firstName: student.first_name },
    chapter: service.chapterRef(started.track, code),
    stars: started.stars,
    lessonHtml: getLessonHtml(started.track, code),
    pdfs,
    // le corrigé d'une feuille pas encore faite n'est jamais envoyé
    worksheets: ([1, 2] as const)
      .filter((n) => content.worksheets[n])
      .map((n) => ({
        number: n,
        done: done.has(n),
        answerKey: done.has(n) ? adultAnswerKey(started.track, code, n) : null,
        answerKeyPdf:
          done.has(n) && answerKeyPdfPath(started.track, code, n)
            ? `/api/family/students/${student.id}/chapters/${code}/answer-keys/${n}`
            : null,
      })),
  });
};
chapter.params = dto.ChapterParams;

export const answerKeyPdf: ApiHandler<{ params: typeof dto.AnswerKeyParams }> = async (
  req,
  res,
) => {
  const student = await followedStudent(req, res);
  if (!student) {
    return;
  }
  const { code, worksheet } = req.params;
  const started = await service.startedChapter(student, code);
  if (!started) {
    return void sendProblem(res, 404, { type: CHAPTER_NOT_STARTED });
  }
  if (!(await service.doneWorksheets(student, code)).has(worksheet)) {
    return void sendProblem(res, 403, { type: ANSWER_KEY_NOT_YET });
  }
  const file = answerKeyPdfPath(started.track, code, worksheet);
  if (!file) {
    return void sendProblem(res, 404, { type: ANSWER_KEY_PDF_NOT_FOUND });
  }
  res.set('Cache-Control', 'private, no-store');
  res.type('application/pdf').send(await fs.readFile(file));
};
answerKeyPdf.params = dto.AnswerKeyParams;

// Le détail des essais : réservé au suivi complet
export const detail: ApiHandler<{ params: typeof dto.StudentParams }> = async (
  req,
  res: Response<dto.StudentDetail>,
) => {
  const student = await followedStudent(req, res);
  if (!student) {
    return;
  }
  if ((await accessTo(req.session!.userId!, student.id)) !== 'full') {
    return void sendProblem(res, 403, { type: FULL_ACCESS_ONLY });
  }
  res.json({
    student: { id: student.id, firstName: student.first_name },
    subjects: await service.detailOf(student),
  });
};
detail.params = dto.StudentParams;
