import { sendProblem } from '@igojs/server';
import type { ApiHandler } from '@igojs/server';
import type { Response } from 'express';

import User from '../../models/User';
import { UNAUTHENTICATED } from '../../shared/authentication';
import * as dto from './family.dto';
import * as service from './family.service';

const FOLLOWERS_ONLY = '/problems/followers-only';
const CONFUSION_NOT_FOUND = '/problems/confusion-not-found';
const NOT_FOLLOWED = '/problems/not-followed';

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
