import { logger, sendProblem } from '@igojs/server';
import type { ApiHandler } from '@igojs/server';
import type { Request, Response } from 'express';

import { actingUser, adultUser, studentUser } from '../../shared/acting-user';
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
const LOGIN_LINKS_QUOTA = '/problems/login-links-quota';
const STUDENTS_ONLY = '/problems/students-only';
const LINKED_ACCOUNT = '/problems/linked-account';
const SAME_EMAIL = '/problems/same-email';
const EMAIL_TAKEN = '/problems/email-taken';
const EMAIL_CHANGE_NOT_FOUND = '/problems/email-change-not-found';
const EMAIL_CHANGE_EXPIRED = '/problems/email-change-expired';
const EMAIL_CHANGE_USED = '/problems/email-change-used';

const emailTaken = (res: Response) =>
  sendProblem(res, 409, {
    type: EMAIL_TAKEN,
    errors: [
      {
        path: 'email',
        code: 'email_taken',
        message: 'Cette adresse est déjà celle d’un autre compte.',
      },
    ],
  });

const ROLE_CONFLICT_MESSAGES = {
  email: 'Cette adresse est celle d’un compte parent ou proche. Indique ta propre adresse.',
  parentEmail: 'Cette adresse est celle d’un compte élève. Indique l’adresse d’un parent.',
};

export const signUp: ApiHandler<{ body: typeof dto.SignUp }> = async (req, res) => {
  if (!getTrack(req.body.track)?.open) {
    return void sendProblem(res, 400, {
      type: TRACK_CLOSED,
      errors: [{ path: 'track', code: 'track_closed', message: 'Cette classe n’est pas ouverte.' }],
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

export const signUpAdult: ApiHandler<{ body: typeof dto.SignUpAdult }> = async (req, res) => {
  const result = await service.signUpAdult(req.body);
  if ('conflict' in result) {
    return void sendProblem(res, 409, {
      type: ROLE_CONFLICT,
      errors: [
        {
          path: 'email',
          code: 'role_conflict',
          message: 'Cette adresse est celle d’un compte élève. Indiquez votre propre adresse.',
        },
      ],
    });
  }
  res.status(204).end();
};
signUpAdult.body = dto.SignUpAdult;

// Même réponse pour une adresse inconnue : on ne révèle pas qui a un compte
export const sendLoginLink: ApiHandler<{ body: typeof dto.SendLoginLink }> = async (req, res) => {
  const user = await service.findUserByEmail(req.body.email);
  const sent = user
    ? await service.sendLoginLink(user)
    : await service.countUnknownRequest(req.body.email);
  if (!sent) {
    return void sendProblem(res, 429, {
      type: LOGIN_LINKS_QUOTA,
      errors: [
        {
          path: 'email',
          code: 'login_links_quota',
          message:
            'Déjà 5 liens envoyés en 24 heures. Le dernier est peut-être dans les indésirables ; un nouveau pourra partir demain.',
        },
      ],
    });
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
  const user = await studentUser(req, res);
  if (!user) {
    return;
  }
  if (user.role !== 'student') {
    return void sendProblem(res, 403, { type: STUDENTS_ONLY });
  }
  const student = await service.completeOnboarding(user, req.body);
  res.json(dto.serializeMe(student));
};
completeOnboarding.body = dto.Onboarding;

export const me: ApiHandler = async (req, res: Response<dto.Me>) => {
  const found = await actingUser(req, res);
  if (found) {
    const switched = found.acting.id !== found.authenticated.id;
    res.json(dto.serializeMe(found.acting, switched ? found.acting : null));
  }
};

export const settings: ApiHandler = async (req, res: Response<dto.Settings>) => {
  const user = await studentUser(req, res);
  if (!user) {
    return;
  }
  if (user.role !== 'student') {
    return void sendProblem(res, 403, { type: STUDENTS_ONLY });
  }
  res.json(dto.serializeSettings(user, await service.currentDays(user.id)));
};

export const saveSettings: ApiHandler<{ body: typeof dto.SaveSettings }> = async (
  req,
  res: Response<dto.Settings>,
) => {
  const user = await studentUser(req, res);
  if (!user) {
    return;
  }
  if (user.role !== 'student') {
    return void sendProblem(res, 403, { type: STUDENTS_ONLY });
  }
  const saved = await service.saveSettings(user, req.body);
  res.json(dto.serializeSettings(saved, await service.currentDays(user.id)));
};
saveSettings.body = dto.SaveSettings;

export const changeEmail: ApiHandler<{ body: typeof dto.ChangeEmail }> = async (req, res) => {
  const user = await adultUser(req, res);
  if (!user) {
    return;
  }
  const result = await service.requestEmailChange(user, req.body.email);
  if ('error' in result) {
    if (result.error === 'taken') {
      return void emailTaken(res);
    }
    if (result.error === 'linked') {
      return void sendProblem(res, 403, { type: LINKED_ACCOUNT });
    }
    return void sendProblem(res, 400, {
      type: SAME_EMAIL,
      errors: [{ path: 'email', code: 'same_email', message: 'C’est déjà ton adresse.' }],
    });
  }
  res.status(204).end();
};
changeEmail.body = dto.ChangeEmail;

export const confirmEmail: ApiHandler<{ body: typeof dto.ConfirmEmail }> = async (
  req,
  res: Response<dto.Me>,
) => {
  const result = await service.confirmEmailChange(req.body.token);
  if ('user' in result) {
    req.session = { userId: result.user.id };
    return void res.json(dto.serializeMe(result.user));
  }
  switch (result.error) {
    case 'not_found':
      return void sendProblem(res, 404, { type: EMAIL_CHANGE_NOT_FOUND });
    case 'expired':
      return void sendProblem(res, 410, { type: EMAIL_CHANGE_EXPIRED });
    case 'used':
      return void sendProblem(res, 410, { type: EMAIL_CHANGE_USED });
    case 'taken':
      return void emailTaken(res);
  }
};
confirmEmail.body = dto.ConfirmEmail;

// On se déconnecte de l'appareil où l'on est
export const logout: ApiHandler = async (req, res) => {
  req.session = null;
  res.status(204).end();
};

export const deleteAccount: ApiHandler = async (req, res) => {
  const user = await adultUser(req, res);
  if (!user) {
    return;
  }
  await service.deleteAccount(user);
  logger.info('account deleted', { user_id: user.id, role: user.role });
  req.session = null;
  res.status(204).end();
};
