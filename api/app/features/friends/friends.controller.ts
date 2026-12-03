import { sendProblem } from '@igojs/server';
import type { ApiHandler } from '@igojs/server';
import type { Request, Response } from 'express';

import Friendship from '../../models/Friendship';
import User from '../../models/User';
import { UNAUTHENTICATED } from '../../shared/authentication';
import * as dto from './friends.dto';
import * as service from './friends.service';

const NOT_ALLOWED = '/problems/not-allowed';
const FRIEND_CODE_UNKNOWN = '/problems/friend-code-unknown';
const OWN_FRIEND_CODE = '/problems/own-friend-code';
const TOO_MANY_FRIENDS = '/problems/too-many-friends';
const TOO_MANY_ATTEMPTS = '/problems/too-many-attempts';
const FRIENDSHIP_NOT_FOUND = '/problems/friendship-not-found';

const TOO_MANY = 'Trop d’essais. Réessaie dans une heure.';

// L'élève connecté ; un adulte n'a pas d'amis sur Nitroz
const currentStudent = async <P>(req: Request<P>, res: Response) => {
  const user = await User.find(req.session!.userId!);
  if (!user) {
    req.session = null;
    sendProblem(res, 401, { type: UNAUTHENTICATED });
    return null;
  }
  if (user.role !== 'student') {
    sendProblem(res, 403, { type: NOT_ALLOWED });
    return null;
  }
  return user;
};

const codeError = (res: Response, status: number, type: string, message: string) =>
  sendProblem(res, status, {
    type,
    errors: [{ path: 'code', code: type.split('/').pop()!, message }],
  });

export const list: ApiHandler = async (req, res: Response<dto.FriendList>) => {
  const student = await currentStudent(req, res);
  if (!student) {
    return;
  }
  res.json({
    code: await service.codeOf(student),
    friends: (await service.friendsOf(student.id)).map(({ id, firstName, avatar }) => ({
      id,
      firstName,
      avatar,
    })),
  });
};

export const add: ApiHandler<{ body: typeof dto.AddFriend }> = async (
  req,
  res: Response<dto.Added>,
) => {
  const student = await currentStudent(req, res);
  if (!student) {
    return;
  }
  const key = `user:${student.id}`;
  if (await service.tooManyMisses(key)) {
    return void codeError(res, 429, TOO_MANY_ATTEMPTS, TOO_MANY);
  }
  const result = await service.addFriend(student, await service.findByCode(req.body.code));
  if ('error' in result) {
    if (result.error === 'unknown') {
      await service.countMiss(key);
      return void codeError(
        res,
        404,
        FRIEND_CODE_UNKNOWN,
        'Ce code ne marche pas. Vérifie-le avec ton ami.',
      );
    }
    if (result.error === 'self') {
      return void codeError(res, 400, OWN_FRIEND_CODE, 'C’est ton code : envoie-le à tes amis.');
    }
    return void codeError(
      res,
      409,
      TOO_MANY_FRIENDS,
      result.error === 'full'
        ? `Tu as déjà ${service.MAX_FRIENDS} amis sur Nitroz, c’est le maximum.`
        : `${result.friend?.first_name} a déjà ${service.MAX_FRIENDS} amis sur Nitroz.`,
    );
  }
  const friendship = (await Friendship.where({
    student_id: Math.min(student.id, result.friend.id),
    friend_id: Math.max(student.id, result.friend.id),
  }).first())!;
  res.status(result.created ? 201 : 200).json({
    friend: {
      id: friendship.id,
      firstName: result.friend.first_name ?? '',
      avatar: result.friend.avatar,
    },
    already: !result.created,
  });
};
add.body = dto.AddFriend;

export const remove: ApiHandler<{ params: typeof dto.FriendParams }> = async (req, res) => {
  const student = await currentStudent(req, res);
  if (!student) {
    return;
  }
  if (!(await service.removeFriend(student.id, req.params.id))) {
    return void sendProblem(res, 404, { type: FRIENDSHIP_NOT_FOUND });
  }
  res.status(204).end();
};
remove.params = dto.FriendParams;

// Changer mon lien : l'ancien code ne marche plus, les amitiés restent
export const renewCode: ApiHandler = async (req, res: Response<dto.FriendCode>) => {
  const student = await currentStudent(req, res);
  if (!student) {
    return;
  }
  res.json({ code: await service.renewCode(student) });
};

// Public : le prénom et l'avatar de qui invite, rien d'autre ; un code inconnu ne dit pas s'il a existé
export const showLink: ApiHandler<{ params: typeof dto.LinkParams }> = async (
  req,
  res: Response<dto.FriendLink>,
) => {
  const key = `ip:${req.ip ?? 'unknown'}`;
  if (await service.tooManyMisses(key)) {
    return void sendProblem(res, 429, { type: TOO_MANY_ATTEMPTS, detail: TOO_MANY });
  }
  const friend = await service.findByCode(req.params.code);
  if (!friend) {
    await service.countMiss(key);
    return void sendProblem(res, 404, { type: FRIEND_CODE_UNKNOWN });
  }
  const viewer = req.session?.userId ? await User.find(req.session.userId) : null;
  const relation: dto.FriendLink['relation'] = !viewer
    ? 'visitor'
    : viewer.role !== 'student'
      ? 'adult'
      : viewer.id === friend.id
        ? 'self'
        : (await service.areFriends(viewer.id, friend.id))
          ? 'friend'
          : 'none';
  res.json({
    code: friend.friend_code!,
    firstName: friend.first_name ?? '',
    avatar: friend.avatar,
    relation,
    full: (await service.countFriends(friend.id)) >= service.MAX_FRIENDS,
  });
};
showLink.params = dto.LinkParams;
