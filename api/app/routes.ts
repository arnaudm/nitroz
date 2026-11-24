import type { Express } from 'express';

import tracks from './features/tracks/tracks.routes';

export const init = (app: Express) => {
  app.api('/tracks', tracks);
};
