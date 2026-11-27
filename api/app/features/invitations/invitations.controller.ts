import { sendProblem } from '@igojs/server';
import type { ApiHandler } from '@igojs/server';
import type { Response } from 'express';

import * as accountsDto from '../accounts/accounts.dto';
import * as dto from './invitations.dto';
import * as service from './invitations.service';
import type { Lookup } from './invitations.service';

const INVITATION_NOT_FOUND = '/problems/invitation-not-found';
const INVITATION_EXPIRED = '/problems/invitation-expired';
const INVITATION_USED = '/problems/invitation-used';
const ROLE_CONFLICT = '/problems/role-conflict';
const CONSENT_ONLY = '/problems/consent-only';

const fail = (res: Response, error: Exclude<Lookup, { follower: unknown }>['error']) => {
  switch (error) {
    case 'not_found':
      return sendProblem(res, 404, { type: INVITATION_NOT_FOUND });
    case 'expired':
      return sendProblem(res, 410, { type: INVITATION_EXPIRED });
    case 'used':
      return sendProblem(res, 410, { type: INVITATION_USED });
  }
};

export const show: ApiHandler<{ params: typeof dto.TokenParams }> = async (
  req,
  res: Response<dto.Invitation>,
) => {
  const found = await service.lookup(req.params.token);
  if ('error' in found) {
    return void fail(res, found.error);
  }
  res.json(dto.serialize(service.describe(found.follower, found.student)));
};
show.params = dto.TokenParams;

// Accepter connecte : le lien est arrivé dans la boîte de la personne invitée
export const accept: ApiHandler<{ params: typeof dto.TokenParams }> = async (
  req,
  res: Response<accountsDto.Me>,
) => {
  const found = await service.lookup(req.params.token);
  if ('error' in found) {
    return void fail(res, found.error);
  }
  const result = await service.accept(found.follower, found.student);
  if ('conflict' in result) {
    return void sendProblem(res, 409, {
      type: ROLE_CONFLICT,
      detail: 'Cette adresse est celle d’un compte élève.',
    });
  }
  req.session = { userId: result.user.id };
  res.json(accountsDto.serializeMe(result.user));
};
accept.params = dto.TokenParams;

export const refuse: ApiHandler<{ params: typeof dto.TokenParams }> = async (req, res) => {
  const found = await service.lookup(req.params.token);
  if ('error' in found) {
    return void fail(res, found.error);
  }
  if (!found.follower.consent) {
    return void sendProblem(res, 403, { type: CONSENT_ONLY });
  }
  await service.refuse(found.student);
  res.status(204).end();
};
refuse.params = dto.TokenParams;
