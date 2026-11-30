import type { ApiHandler } from '@igojs/server';
import type { Response } from 'express';

import * as dto from './admin.dto';
import * as service from './admin.service';

export const dashboard: ApiHandler = async (_req, res: Response<dto.Dashboard>) => {
  res.json(await service.dashboard());
};
