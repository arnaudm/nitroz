import { sendProblem } from '@igojs/server';
import type { ApiHandler } from '@igojs/server';

import { studentUser } from '../../shared/acting-user';
import * as dto from './confusions.dto';
import * as service from './confusions.service';

export const report: ApiHandler<{ body: typeof dto.ReportConfusion }> = async (req, res) => {
  const user = await studentUser(req, res);
  if (!user) {
    return;
  }
  if (user.role !== 'student') {
    return void sendProblem(res, 403, { type: '/problems/students-only' });
  }
  const confusion = await service.report(user, req.body);
  if (!confusion) {
    return void sendProblem(res, 404, { type: '/problems/box-not-found' });
  }
  res.status(204).end();
};
report.body = dto.ReportConfusion;
