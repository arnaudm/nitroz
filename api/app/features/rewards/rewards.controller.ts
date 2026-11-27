import { sendProblem } from '@igojs/server';
import type { ApiHandler } from '@igojs/server';
import type { Request, Response } from 'express';

import Reward from '../../models/Reward';
import User from '../../models/User';
import { UNAUTHENTICATED } from '../../shared/authentication';
import { accessTo } from '../family/family.service';
import * as dto from './rewards.dto';
import * as service from './rewards.service';

const FULL_ACCESS_ONLY = '/problems/full-access-only';
const REWARD_NOT_FOUND = '/problems/reward-not-found';
const REWARD_REACHED = '/problems/reward-reached';
const REWARD_NOT_REACHED = '/problems/reward-not-reached';

const currentAdult = async <P>(req: Request<P>, res: Response) => {
  const user = await User.find(req.session!.userId!);
  if (!user) {
    req.session = null;
    sendProblem(res, 401, { type: UNAUTHENTICATED });
    return null;
  }
  return user;
};

// La récompense, si l'adulte suit son élève en suivi complet
const ownedReward = async <P>(req: Request<P>, res: Response, id: number) => {
  const adult = await currentAdult(req, res);
  if (!adult) {
    return null;
  }
  const reward = await Reward.find(id);
  if (!reward) {
    sendProblem(res, 404, { type: REWARD_NOT_FOUND });
    return null;
  }
  if ((await accessTo(adult.id, reward.student_id)) !== 'full') {
    sendProblem(res, 403, { type: FULL_ACCESS_ONLY });
    return null;
  }
  return reward;
};

export const list: ApiHandler = async (req, res: Response<dto.RewardList>) => {
  const adult = await currentAdult(req, res);
  if (!adult) {
    return;
  }
  if (adult.role !== 'follower') {
    return void sendProblem(res, 403, { type: FULL_ACCESS_ONLY });
  }
  res.json(dto.serialize(await service.listFor(adult)));
};

export const create: ApiHandler<{ body: typeof dto.CreateReward }> = async (req, res) => {
  const adult = await currentAdult(req, res);
  if (!adult) {
    return;
  }
  if ((await accessTo(adult.id, req.body.studentId)) !== 'full') {
    return void sendProblem(res, 403, { type: FULL_ACCESS_ONLY });
  }
  await service.create(adult, req.body.studentId, req.body);
  res.status(204).end();
};
create.body = dto.CreateReward;

// Une récompense à venir se retire ; une atteinte reste, c'est une promesse faite
export const remove: ApiHandler<{ params: typeof dto.RewardParams }> = async (req, res) => {
  const reward = await ownedReward(req, res, req.params.id);
  if (!reward) {
    return;
  }
  if (reward.reached_at) {
    return void sendProblem(res, 409, { type: REWARD_REACHED });
  }
  await reward.delete();
  res.status(204).end();
};
remove.params = dto.RewardParams;

export const markGiven: ApiHandler<{ params: typeof dto.RewardParams }> = async (req, res) => {
  const reward = await ownedReward(req, res, req.params.id);
  if (!reward) {
    return;
  }
  if (!reward.reached_at) {
    return void sendProblem(res, 409, { type: REWARD_NOT_REACHED });
  }
  if (!reward.given_at) {
    await reward.update({ given_at: new Date() });
  }
  res.status(204).end();
};
markGiven.params = dto.RewardParams;
