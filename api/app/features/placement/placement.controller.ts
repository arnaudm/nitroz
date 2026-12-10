import { sendProblem } from '@igojs/server';
import type { ApiHandler } from '@igojs/server';
import type { Response } from 'express';

import { studentOnly } from '../../shared/acting-user';
import * as dto from './placement.dto';
import * as service from './placement.service';

const NO_PLACEMENT = '/problems/no-placement';
const UNKNOWN_EXERCISE = '/problems/unknown-exercise';
const INCOMPLETE_PLACEMENT = '/problems/incomplete-placement';

export const current: ApiHandler = async (req, res: Response<dto.Placement>) => {
  const student = await studentOnly(req, res);
  if (!student) {
    return;
  }
  const placement = await service.view(student);
  if (!placement) {
    return void sendProblem(res, 404, { type: NO_PLACEMENT });
  }
  res.json(dto.serialize(placement));
};

export const saveExercise: ApiHandler<{
  params: typeof dto.ExerciseParams;
  body: typeof dto.SaveExercise;
}> = async (req, res: Response<dto.Placement>) => {
  const student = await studentOnly(req, res);
  if (!student) {
    return;
  }
  const saved = await service.saveExercise(student, req.params.number, req.body.answers);
  if ('error' in saved) {
    const problems = {
      no_placement: [404, NO_PLACEMENT],
      unknown_exercise: [404, UNKNOWN_EXERCISE],
      invalid: [400, UNKNOWN_EXERCISE],
    } as const;
    const [status, type] = problems[saved.error];
    return void sendProblem(res, status, { type });
  }
  const placement = await service.view(student);
  if (!placement) {
    return void sendProblem(res, 404, { type: NO_PLACEMENT });
  }
  res.json(dto.serialize(placement));
};
saveExercise.params = dto.ExerciseParams;
saveExercise.body = dto.SaveExercise;

export const finish: ApiHandler = async (req, res: Response<dto.PlacementResult>) => {
  const student = await studentOnly(req, res);
  if (!student) {
    return;
  }
  const finished = await service.finish(student);
  if ('error' in finished) {
    const problems = {
      no_placement: [404, NO_PLACEMENT],
      incomplete: [409, INCOMPLETE_PLACEMENT],
    } as const;
    const [status, type] = problems[finished.error];
    return void sendProblem(res, status, { type });
  }
  res.json({ chapter: await service.firstChapter(student, finished.subject) });
};
