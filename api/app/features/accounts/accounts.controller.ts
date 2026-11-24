import { sendProblem } from '@igojs/server';
import type { ApiHandler } from '@igojs/server';

import { getTrack } from '../tracks/tracks.service';
import * as dto from './accounts.dto';
import * as service from './accounts.service';

// Les `type` sont ce sur quoi le front branche
const ROLE_CONFLICT = '/problems/role-conflict';
const TRACK_CLOSED = '/problems/track-closed';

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
