import { logger, sendProblem } from '@igojs/server';
import type { ApiHandler } from '@igojs/server';
import type { Response } from 'express';

import User from '../../models/User';
import type { UserRow } from '../../models/User';
import * as accounts from './accounts.service';
import type { ActionResult } from './accounts.service';
import * as dto from './admin.dto';
import * as service from './admin.service';
import * as reports from './reports.service';

export const dashboard: ApiHandler = async (_req, res: Response<dto.Dashboard>) => {
  res.json(await service.dashboard());
};

export const search: ApiHandler<{ query: typeof dto.SearchQuery }> = async (
  req,
  res: Response<dto.AccountList>,
) => {
  res.json({ accounts: await accounts.search(req.query.q) });
};
search.query = dto.SearchQuery;

const ACCOUNT_NOT_FOUND = '/problems/account-not-found';

export const show: ApiHandler<{ params: typeof dto.AccountId }> = async (
  req,
  res: Response<dto.AccountDetail>,
) => {
  const user = await User.find(req.params.id);
  if (!user) {
    return void sendProblem(res, 404, { type: ACCOUNT_NOT_FOUND });
  }
  res.json(await accounts.detail(user));
};
show.params = dto.AccountId;

// Une action sur un compte : tracée dans les journaux (qui, quoi, sur quel compte),
// jamais avec une adresse en clair
const act =
  <B>(
    action: string,
    run: (user: Awaited<ReturnType<typeof User.find>> & {}, body: B) => Promise<ActionResult>,
  ) =>
  async (req: { params: { id: number }; body: B }, res: Response) => {
    const user = await User.find(req.params.id);
    if (!user) {
      return void sendProblem(res, 404, { type: ACCOUNT_NOT_FOUND });
    }
    const result = await run(user, req.body);
    if ('error' in result) {
      return void sendProblem(res, result.status, { type: result.error, detail: result.detail });
    }
    const admin = res.locals.admin as UserRow;
    logger.info('admin action', { action, admin_id: admin.id, user_id: user.id });
    res.status(204).end();
  };

export const changeEmail: ApiHandler<{
  params: typeof dto.AccountId;
  body: typeof dto.EmailBody;
}> = act('email-change', (user, body: { email: string }) => accounts.changeEmail(user, body.email));
changeEmail.params = dto.AccountId;
changeEmail.body = dto.EmailBody;

export const loginLink: ApiHandler<{ params: typeof dto.AccountId }> = act('login-link', (user) =>
  accounts.loginLink(user),
);
loginLink.params = dto.AccountId;

export const parentEmail: ApiHandler<{
  params: typeof dto.AccountId;
  body: typeof dto.EmailBody;
}> = act('parent-email', (user, body: { email: string }) =>
  accounts.correctParentEmail(user, body.email),
);
parentEmail.params = dto.AccountId;
parentEmail.body = dto.EmailBody;

export const changeTrack: ApiHandler<{
  params: typeof dto.AccountId;
  body: typeof dto.TrackBody;
}> = act('track', (user, body: { track: string }) => accounts.changeTrack(user, body.track));
changeTrack.params = dto.AccountId;
changeTrack.body = dto.TrackBody;

export const remove: ApiHandler<{
  params: typeof dto.AccountId;
  body: typeof dto.DeleteBody;
}> = act('delete', (user, body: { email: string }) => accounts.remove(user, body.email));
remove.params = dto.AccountId;
remove.body = dto.DeleteBody;

export const listReports: ApiHandler<{ query: typeof dto.ReportsQuery }> = async (
  req,
  res: Response<dto.ReportList>,
) => {
  res.json({ reports: await reports.listReports(req.query.handled === 'oui') });
};
listReports.query = dto.ReportsQuery;

export const markReport: ApiHandler<{
  params: typeof dto.ReportId;
  body: typeof dto.ReportBody;
}> = async (req, res) => {
  if (!(await reports.markReport(req.params.id, req.body.handled))) {
    return void sendProblem(res, 404, { type: '/problems/report-not-found' });
  }
  res.status(204).end();
};
markReport.params = dto.ReportId;
markReport.body = dto.ReportBody;
