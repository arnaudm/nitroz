import { sendProblem } from '@igojs/server';
import type { ApiHandler } from '@igojs/server';
import type { Response } from 'express';

import User from '../../models/User';
import { UNAUTHENTICATED } from '../../shared/authentication';
import type * as dto from './team.dto';
import * as service from './team.service';

const NOT_ALLOWED = '/problems/not-allowed';

// Un adulte ne voit pas la semaine des amis de l'élève qu'il suit
export const show: ApiHandler = async (req, res: Response<dto.Team>) => {
  const user = await User.find(req.session!.userId!);
  if (!user) {
    req.session = null;
    return void sendProblem(res, 401, { type: UNAUTHENTICATED });
  }
  if (user.role !== 'student') {
    return void sendProblem(res, 403, { type: NOT_ALLOWED });
  }
  const team = await service.teamOf(user);
  res.json({
    today: team.today,
    cards: team.cards.map(({ id, firstName, avatar, sessions, days, streak }) => ({
      id,
      firstName,
      avatar,
      sessions,
      days,
      streak,
    })),
  });
};
