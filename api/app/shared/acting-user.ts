import type { Instance } from '@igojs/db';
import { sendProblem } from '@igojs/server';
import type { Request, Response } from 'express';

import User from '../models/User';
import type { UserRow } from '../models/User';
import { UNAUTHENTICATED } from './authentication';

// La bascule d'un adulte vers l'espace d'un enfant rattaché (US-58).
//
// Qui s'est authentifié ne change jamais : `session.userId` reste l'adulte, et
// `session.actingAs` dit sur quel enfant la session est ouverte. Le rattachement
// se revérifie ici à chaque requête, pas seulement au moment de basculer : un
// identifiant forgé, un enfant détaché ou porté par quelqu'un d'autre répond 403.
export const SWITCHED_SESSION = '/problems/switched-session';
const NOT_LINKED = '/problems/not-linked';

export interface Acting {
  // le compte qui s'est authentifié
  authenticated: Instance<UserRow>;
  // celui pour qui la requête agit : l'enfant en session basculée, sinon le même
  acting: Instance<UserRow>;
}

// Le compte authentifié, et celui pour qui la requête agit. Répond lui-même en
// cas d'échec : un `null` veut dire que la réponse est déjà partie.
//
// Générique sur les paramètres de route, comme les gardes : une signature
// `Request` figée imposerait ses paramètres au handler appelant.
export const actingUser = async <P>(req: Request<P>, res: Response): Promise<Acting | null> => {
  const authenticated = await User.find(req.session!.userId!);
  if (!authenticated) {
    req.session = null;
    sendProblem(res, 401, { type: UNAUTHENTICATED });
    return null;
  }
  const childId = req.session!.actingAs;
  if (childId === undefined) {
    return { authenticated, acting: authenticated };
  }
  const child = await linkedChild(authenticated, childId);
  // L'enfant a disparu ou n'est plus porté : on quitte la bascule sans
  // déconnecter l'adulte, qui est toujours authentifié.
  if (!child) {
    delete req.session!.actingAs;
    sendProblem(res, 403, { type: NOT_LINKED });
    return null;
  }
  return { authenticated, acting: child };
};

const linkedChild = async (authenticated: Instance<UserRow>, childId: number) => {
  const child = await User.find(childId);
  return child && child.linked_to === authenticated.id ? child : null;
};

// Pour une route publique : qui regarde, enfant rattaché compris ; null pour un visiteur.
// Ne répond jamais : une bascule qui ne tient plus montre la page à l'adulte.
export const viewerOf = async <P>(req: Request<P>) => {
  const userId = req.session?.userId;
  const authenticated = userId ? await User.find(userId) : null;
  if (!authenticated) {
    return null;
  }
  const childId = req.session?.actingAs;
  if (childId === undefined) {
    return authenticated;
  }
  return (await linkedChild(authenticated, childId)) ?? authenticated;
};

// Pour une route d'élève : le compte qui agit, enfant rattaché compris.
export const studentUser = async <P>(req: Request<P>, res: Response) => {
  const found = await actingUser(req, res);
  return found && found.acting;
};

const STUDENTS_ONLY = '/problems/students-only';

// Pour une route réservée à l'élève lui-même : le compte qui agit, à condition qu'il soit
// un élève. Un adulte qui suit sans être passé dans l'espace d'un enfant répond 403.
export const studentOnly = async <P>(req: Request<P>, res: Response) => {
  const user = await studentUser(req, res);
  if (!user) {
    return null;
  }
  if (user.role !== 'student') {
    sendProblem(res, 403, { type: STUDENTS_ONLY });
    return null;
  }
  return user;
};

// Pour une route d'adulte : le compte authentifié, et jamais en session basculée.
// L'espace famille, les invitations, le compte et l'admin appartiennent à l'adulte ;
// depuis l'espace d'un enfant, ils répondent non.
export const adultUser = async <P>(req: Request<P>, res: Response) => {
  const found = await actingUser(req, res);
  if (!found) {
    return null;
  }
  if (req.session!.actingAs !== undefined) {
    sendProblem(res, 403, { type: SWITCHED_SESSION });
    return null;
  }
  return found.authenticated;
};
