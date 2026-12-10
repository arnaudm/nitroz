import { sendProblem } from '@igojs/server';
import type { NextFunction, Request, Response } from 'express';

import User from '../models/User';
import type { UserRow } from '../models/User';

// Les administrateurs : les adresses de ADMIN_EMAILS, séparées par des virgules
export const adminEmails = () =>
  (process.env.ADMIN_EMAILS ?? '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

// Un compte sans adresse n'est jamais administrateur : il n'a rien à comparer.
export const isAdmin = (user: Pick<UserRow, 'email'>) =>
  user.email !== null && adminEmails().includes(user.email.toLowerCase());

// Pour tout autre visiteur, l'administration n'existe pas : 404, comme une route inconnue
export const requireAdmin = async <P>(req: Request<P>, res: Response, next: NextFunction) => {
  const id = req.session?.userId;
  const user = id ? await User.find(id) : null;
  // Depuis l'espace d'un enfant, l'administration n'existe pas non plus (US-58)
  if (!user || !isAdmin(user) || req.session?.actingAs !== undefined) {
    return void sendProblem(res, 404, { type: '/problems/not-found' });
  }
  res.locals.admin = user;
  next();
};
