import type { NextFunction, Request, Response } from 'express';

import User from '../models/User';
import { parisTodayYmd } from './dates';

// Une visite compte, pas une connexion : une session dure des mois. Elle annule
// aussi les avertissements avant suppression pour inactivité.
export const markSeen = (userId: number, now = new Date()) =>
  User.where({ id: userId }).update({
    last_seen_at: now,
    deletion_warned_at: null,
    deletion_reminded_at: null,
  });

// Au plus une écriture par jour et par session
export const trackVisit = (req: Request, _res: Response, next: NextFunction) => {
  const userId = req.session?.userId;
  const today = parisTodayYmd();
  if (!userId || req.session!.seenOn === today) {
    return next();
  }
  req.session!.seenOn = today;
  markSeen(userId).then(() => next(), next);
};
