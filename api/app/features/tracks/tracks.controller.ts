import type { ApiHandler } from '@igojs/server';
import type { Response } from 'express';

import * as dto from './tracks.dto';
import { listOpenTracks } from './tracks.service';

// Public : l'accueil et l'inscription en ont besoin avant toute connexion.
export const index: ApiHandler = async (_req, res: Response<dto.TrackList>) => {
  res.json({ tracks: listOpenTracks().map(dto.serialize) });
};
