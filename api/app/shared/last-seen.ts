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

// Au plus une écriture par jour et par session. En session basculée, c'est
// l'enfant qu'on voit travailler : c'est sa visite qu'on note (US-58), suivie
// à part pour qu'une bascule ne masque pas la visite de l'adulte.
export const trackVisit = (req: Request, _res: Response, next: NextFunction) => {
  const session = req.session;
  const childId = session?.actingAs;
  const userId = childId ?? session?.userId;
  const today = parisTodayYmd();
  const seenOn = childId === undefined ? session?.seenOn : session?.childSeenOn;
  if (!userId || seenOn === today) {
    return next();
  }
  if (childId === undefined) {
    session!.seenOn = today;
  } else {
    session!.childSeenOn = today;
  }
  markSeen(userId).then(() => next(), next);
};
