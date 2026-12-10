import { sendProblem } from '@igojs/server';
import type { ApiHandler } from '@igojs/server';
import type { Response } from 'express';

import { studentUser } from '../../shared/acting-user';
import type * as dto from './team.dto';
import * as service from './team.service';

const NOT_ALLOWED = '/problems/not-allowed';

// Un adulte ne voit pas la semaine des amis de l'élève qu'il suit
export const show: ApiHandler = async (req, res: Response<dto.Team>) => {
  const user = await studentUser(req, res);
  if (!user) {
    return;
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
