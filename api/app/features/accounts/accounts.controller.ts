import { sendProblem } from '@igojs/server';
import type { ApiHandler } from '@igojs/server';
import type { Request, Response } from 'express';

import User from '../../models/User';
import { UNAUTHENTICATED } from '../../shared/authentication';
import { getTrack } from '../tracks/tracks.service';
import * as dto from './accounts.dto';
import * as service from './accounts.service';
import type { LoginResult } from './accounts.service';

// Les `type` sont ce sur quoi le front branche
const ROLE_CONFLICT = '/problems/role-conflict';
const TRACK_CLOSED = '/problems/track-closed';
const LOGIN_LINK_NOT_FOUND = '/problems/login-link-not-found';
const LOGIN_LINK_EXPIRED = '/problems/login-link-expired';
const LOGIN_LINK_USED = '/problems/login-link-used';
const LOGIN_CODE_WRONG = '/problems/login-code-wrong';
const STUDENTS_ONLY = '/problems/students-only';

const ROLE_CONFLICT_MESSAGES = {
  email: 'Cette adresse est celle d’un compte parent ou proche. Indique ta propre adresse.',
  parentEmail: 'Cette adresse est celle d’un compte élève. Indique l’adresse d’un parent.',
};

export const signUp: ApiHandler<{ body: typeof dto.SignUp }> = async (req, res) => {
  if (!getTrack(req.body.track)?.open) {
    return void sendProblem(res, 400, {
      type: TRACK_CLOSED,
      errors: [{ path: 'track', code: 'track_closed', message: 'Ce programme n’est pas ouvert.' }],
    });
  }
  const result = await service.signUpStudent(req.body);
  if ('conflict' in result) {
    return void sendProblem(res, 409, {
      type: ROLE_CONFLICT,
      errors: [
        {
          path: result.conflict,
          code: 'role_conflict',
          message: ROLE_CONFLICT_MESSAGES[result.conflict],
        },
      ],
    });
  }
  res.status(204).end();
};
signUp.body = dto.SignUp;

// Même réponse pour une adresse inconnue : on ne révèle pas qui a un compte
export const sendLoginLink: ApiHandler<{ body: typeof dto.SendLoginLink }> = async (req, res) => {
  const user = await service.findUserByEmail(req.body.email);
  if (user) {
    await service.sendLoginLink(user);
  }
  res.status(204).end();
};
sendLoginLink.body = dto.SendLoginLink;

const login = (req: Request, res: Response<dto.Me>, result: LoginResult) => {
  if ('user' in result) {
    req.session = { userId: result.user.id };
    return void res.json(dto.serializeMe(result.user));
  }
  switch (result.error) {
    case 'not_found':
      return void sendProblem(res, 404, { type: LOGIN_LINK_NOT_FOUND });
    case 'used':
      return void sendProblem(res, 410, { type: LOGIN_LINK_USED });
    case 'expired':
      return void sendProblem(res, 410, {
        type: LOGIN_LINK_EXPIRED,
        errors: [
          {
            path: 'code',
            code: 'expired',
            message: 'Ce code ne marche plus. Demande un nouveau lien.',
          },
        ],
      });
    case 'wrong_code':
      return void sendProblem(res, 400, {
        type: LOGIN_CODE_WRONG,
        errors: [
          {
            path: 'code',
            code: 'wrong_code',
            message: 'Ce n’est pas le bon code. Vérifie le dernier mail reçu.',
          },
        ],
      });
  }
};

export const loginWithToken: ApiHandler<{ body: typeof dto.LoginWithToken }> = async (
  req,
  res: Response<dto.Me>,
) => {
  login(req, res, await service.loginWithToken(req.body.token));
};
loginWithToken.body = dto.LoginWithToken;

export const loginWithCode: ApiHandler<{ body: typeof dto.LoginWithCode }> = async (
  req,
  res: Response<dto.Me>,
) => {
  login(req, res, await service.loginWithCode(req.body.email, req.body.code));
};
loginWithCode.body = dto.LoginWithCode;

export const completeOnboarding: ApiHandler<{ body: typeof dto.Onboarding }> = async (
  req,
  res: Response<dto.Me>,
) => {
  const user = await User.find(req.session!.userId!);
  if (!user) {
    req.session = null;
    return void sendProblem(res, 401, { type: UNAUTHENTICATED });
  }
  if (user.role !== 'student') {
    return void sendProblem(res, 403, { type: STUDENTS_ONLY });
  }
  const student = await service.completeOnboarding(user, req.body);
  res.json(dto.serializeMe(student));
};
completeOnboarding.body = dto.Onboarding;

export const me: ApiHandler = async (req, res: Response<dto.Me>) => {
  const user = await User.find(req.session!.userId!);
  if (!user) {
    req.session = null;
    return void sendProblem(res, 401, { type: UNAUTHENTICATED });
  }
  res.json(dto.serializeMe(user));
};
