import { sendProblem } from '@igojs/server';
import type { ApiHandler } from '@igojs/server';
import type { Response } from 'express';

import User from '../../models/User';
import { UNAUTHENTICATED } from '../../shared/authentication';
import * as dto from './today.dto';
import { subjectsFor } from './subjects.service';
import { getToday } from './today.service';

const STUDENTS_ONLY = '/problems/students-only';

export const show: ApiHandler = async (req, res: Response<dto.Today>) => {
  const user = await User.find(req.session!.userId!);
  if (!user) {
    req.session = null;
    return void sendProblem(res, 401, { type: UNAUTHENTICATED });
  }
  if (user.role !== 'student') {
    return void sendProblem(res, 403, { type: STUDENTS_ONLY });
  }
  res.json(dto.serialize(user.first_name, await getToday(user)));
};

export const subjects: ApiHandler = async (req, res: Response<dto.SubjectList>) => {
  const user = await User.find(req.session!.userId!);
  if (!user) {
    req.session = null;
    return void sendProblem(res, 401, { type: UNAUTHENTICATED });
  }
  if (user.role !== 'student') {
    return void sendProblem(res, 403, { type: STUDENTS_ONLY });
  }
  res.json(dto.serializeSubjects(await subjectsFor(user)));
};
