import { sendProblem } from '@igojs/server';
import type { ApiHandler } from '@igojs/server';

import { studentUser } from '../../shared/acting-user';
import * as dto from './error-reports.dto';
import * as service from './error-reports.service';

export const report: ApiHandler<{ body: typeof dto.ReportError }> = async (req, res) => {
  const user = await studentUser(req, res);
  if (!user) {
    return;
  }
  const result = await service.report(user, req.body);
  if ('error' in result) {
    if (result.error === 'quota') {
      return void sendProblem(res, 429, {
        type: '/problems/too-many-reports',
        detail:
          user.role === 'student'
            ? 'Tu as déjà envoyé beaucoup de signalements aujourd’hui, on les lit d’abord.'
            : 'Vous avez déjà envoyé beaucoup de signalements aujourd’hui, nous les lisons d’abord.',
      });
    }
    return void sendProblem(res, 404, { type: '/problems/sheet-not-found' });
  }
  res.status(204).end();
};
report.body = dto.ReportError;
