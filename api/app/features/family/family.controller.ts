import { sendProblem } from '@igojs/server';
import type { ApiHandler } from '@igojs/server';
import type { Request, Response } from 'express';

import User from '../../models/User';
import { UNAUTHENTICATED } from '../../shared/authentication';
import * as dto from './family.dto';
import * as service from './family.service';
import { accessTo } from './family.service';

const FOLLOWERS_ONLY = '/problems/followers-only';
const CONFUSION_NOT_FOUND = '/problems/confusion-not-found';
const NOT_FOLLOWED = '/problems/not-followed';
const FULL_ACCESS_ONLY = '/problems/full-access-only';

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
