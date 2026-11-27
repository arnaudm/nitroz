import type { Express } from 'express';

import accounts from './features/accounts/accounts.routes';
import chapters from './features/chapters/chapters.routes';
import confusions from './features/confusions/confusions.routes';
import studySessions from './features/study-sessions/study-sessions.routes';
import today from './features/today/today.routes';
import tracks from './features/tracks/tracks.routes';

export const init = (app: Express) => {
  app.api('/accounts', accounts);
  app.api('/chapters', chapters);
  app.api('/confusions', confusions);
  app.api('/study-sessions', studySessions);
  app.api('/today', today);
  app.api('/tracks', tracks);
};
