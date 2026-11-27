import { sendProblem } from '@igojs/server';
import type { ApiHandler } from '@igojs/server';
import type { Request, Response } from 'express';

import Follower from '../../models/Follower';
import User from '../../models/User';
import { UNAUTHENTICATED } from '../../shared/authentication';
import * as dto from './followers.dto';
import * as service from './followers.service';

const NOT_ALLOWED = '/problems/not-allowed';
const FOLLOWER_NOT_FOUND = '/problems/follower-not-found';
const CONSENT_LOCKED = '/problems/consent-locked';
const NOT_INVITED = '/problems/not-invited';
const ALREADY_FOLLOWING = '/problems/already-following';
const ROLE_CONFLICT = '/problems/role-conflict';
const TOO_MANY_INVITATIONS = '/problems/too-many-invitations';
const RESENT_RECENTLY = '/problems/resent-recently';

// Le message s'affiche sous le champ : on tutoie l'élève, on vouvoie l'adulte
const INVITE_ERRORS = {
  student_email: {
    status: 409,
    type: ROLE_CONFLICT,
    message: () =>
      'Cette adresse est celle d’un compte élève : elle ne peut pas suivre un autre élève.',
  },
  already_following: {
    status: 409,
    type: ALREADY_FOLLOWING,
    message: () => 'Cette personne est déjà invitée.',
  },
  own_email: {
    status: 400,
    type: NOT_ALLOWED,
    message: (formal: boolean) =>
      formal
        ? 'Indiquez l’adresse de quelqu’un d’autre.'
        : 'Indique l’adresse de quelqu’un d’autre.',
  },
  quota: {
    status: 429,
    type: TOO_MANY_INVITATIONS,
    message: () => 'Beaucoup d’invitations sont parties aujourd’hui. La suite demain.',
  },
};

const currentUser = async <P>(req: Request<P>, res: Response) => {
  const user = await User.find(req.session!.userId!);
  if (!user) {
    req.session = null;
    sendProblem(res, 401, { type: UNAUTHENTICATED });
  }
  return user;
};

// La ligne visée, si le compte gère la famille de son élève
const managedFollower = async <P>(req: Request<P>, res: Response, id: number) => {
  const user = await currentUser(req, res);
  if (!user) {
    return null;
  }
  const follower = await Follower.find(id);
  if (!follower || follower.status === 'removed') {
    sendProblem(res, 404, { type: FOLLOWER_NOT_FOUND });
    return null;
  }
  if (!(await service.canManage(user, follower.student_id))) {
    sendProblem(res, 403, { type: NOT_ALLOWED });
    return null;
  }
  return { user, follower };
};

export const list: ApiHandler = async (req, res: Response<dto.FollowerList>) => {
  const user = await currentUser(req, res);
  if (!user) {
    return;
  }
  const students = await service.managedStudents(user);
  const families = await Promise.all(
    students.map(async (student) => ({ student, followers: await service.listOf(student.id) })),
  );
  res.json(dto.serialize(families));
};

export const invite: ApiHandler<{ body: typeof dto.Invite }> = async (
  req,
  res: Response<dto.FollowerView>,
) => {
  const user = await currentUser(req, res);
  if (!user) {
    return;
  }
  const studentId = user.role === 'student' ? user.id : req.body.studentId;
  const student = studentId ? await User.find(studentId) : null;
  if (!student || student.role !== 'student' || !(await service.canManage(user, student.id))) {
    return void sendProblem(res, 403, { type: NOT_ALLOWED });
  }
  const result = await service.invite(user, student, req.body);
  if ('error' in result) {
    const { status, type, message } = INVITE_ERRORS[result.error];
    return void sendProblem(res, status, {
      type,
      errors: [{ path: 'email', code: result.error, message: message(user.role === 'follower') }],
    });
  }
  res.status(201).json(dto.serializeFollower(result.follower));
};
invite.body = dto.Invite;

export const resend: ApiHandler<{ params: typeof dto.FollowerParams }> = async (req, res) => {
  const found = await managedFollower(req, res, req.params.id);
  if (!found) {
    return;
  }
  if (found.follower.status !== 'invited') {
    return void sendProblem(res, 409, { type: NOT_INVITED });
  }
  if (service.sentRecently(found.follower)) {
    return void sendProblem(res, 429, { type: RESENT_RECENTLY });
  }
  await service.resend(found.follower, found.user);
  res.status(204).end();
};
resend.params = dto.FollowerParams;

export const changeAccess: ApiHandler<{
  params: typeof dto.FollowerParams;
  body: typeof dto.ChangeAccess;
}> = async (req, res: Response<dto.FollowerView>) => {
  const found = await managedFollower(req, res, req.params.id);
  if (!found) {
    return;
  }
  if (found.follower.consent) {
    return void sendProblem(res, 409, { type: CONSENT_LOCKED });
  }
  res.json(dto.serializeFollower(await service.changeAccess(found.follower, req.body.access)));
};
changeAccess.params = dto.FollowerParams;
changeAccess.body = dto.ChangeAccess;

export const remove: ApiHandler<{ params: typeof dto.FollowerParams }> = async (req, res) => {
  const found = await managedFollower(req, res, req.params.id);
  if (!found) {
    return;
  }
  if (found.follower.consent) {
    return void sendProblem(res, 409, { type: CONSENT_LOCKED });
  }
  await service.remove(found.follower);
  res.status(204).end();
};
remove.params = dto.FollowerParams;
