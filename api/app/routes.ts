import type { Express } from 'express';

import accounts from './features/accounts/accounts.routes';
import today from './features/today/today.routes';
import tracks from './features/tracks/tracks.routes';

export const init = (app: Express) => {
  app.api('/accounts', accounts);
  app.api('/today', today);
  app.api('/tracks', tracks);
};
