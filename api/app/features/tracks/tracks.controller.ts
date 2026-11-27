import fs from 'node:fs/promises';
import path from 'node:path';

import { sendProblem } from '@igojs/server';
import type { ApiHandler } from '@igojs/server';
import type { Response } from 'express';

import * as dto from './tracks.dto';
import { printablePath } from '../chapters/chapters.service';
import { figurePath } from './chapters.service';
import { listOpenTracks } from './tracks.service';

// Public : l'accueil et l'inscription en ont besoin avant toute connexion.
export const index: ApiHandler = async (_req, res: Response<dto.TrackList>) => {
  res.json({ tracks: listOpenTracks().map(dto.serialize) });
};

// Une image d'une fiche ; le nom est vérifié avant de toucher au disque
export const figure: ApiHandler<{ params: typeof dto.FigureParams }> = async (req, res) => {
  const file = figurePath(req.params.track, req.params.code, req.params.name);
  if (!file) {
    return void sendProblem(res, 404, { type: '/problems/figure-not-found' });
  }
  res.set('Cache-Control', 'private, max-age=86400');
  res.type(path.extname(file)).send(await fs.readFile(file));
};
figure.params = dto.FigureParams;

// Un PDF à imprimer : la fiche ou une feuille, jamais le corrigé
export const printable: ApiHandler<{ params: typeof dto.FigureParams }> = async (req, res) => {
  const file = printablePath(req.params.track, req.params.code, req.params.name);
  if (!file) {
    return void sendProblem(res, 404, { type: '/problems/pdf-not-found' });
  }
  res.set('Cache-Control', 'private, max-age=86400');
  res.type('application/pdf').send(await fs.readFile(file));
};
printable.params = dto.FigureParams;
