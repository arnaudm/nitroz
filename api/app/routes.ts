import type { Express } from 'express';

import accounts from './features/accounts/accounts.routes';
import tracks from './features/tracks/tracks.routes';

export const init = (app: Express) => {
  app.api('/accounts', accounts);
  app.api('/tracks', tracks);
};
