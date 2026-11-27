import { z } from 'zod';

import { ACCESS } from '../../models/Follower';
import type { Access, FollowerRow } from '../../models/Follower';
import type { UserRow } from '../../models/User';

const access = z.enum(ACCESS, { error: 'Choisis ce que cette personne pourra voir.' });

export const Invite = z.object({
  // un élève invite pour lui-même ; un adulte en suivi complet nomme l'élève
  studentId: z.number().int().positive().optional(),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email({ error: 'Cette adresse e-mail n’a pas l’air complète.' })),
  access,
});

export const ChangeAccess = z.object({ access });

export const FollowerParams = z.object({
  id: z.coerce.number().int().positive(),
});

export interface FollowerView {
  id: number;
  email: string;
  access: Access;
  status: 'invited' | 'accepted';
  // le parent prévenu à l'inscription : toujours en suivi complet, ni retiré ni changé
  consent: boolean;
  expired: boolean;
}

export interface StudentFollowers {
  student: { id: number; firstName: string | null };
  followers: FollowerView[];
}

export interface FollowerList {
  students: StudentFollowers[];
}

export const serializeFollower = (f: FollowerRow): FollowerView => ({
  id: f.id,
  email: f.email,
  access: f.access,
  status: f.status === 'accepted' ? 'accepted' : 'invited',
  consent: f.consent,
  expired: f.status === 'invited' && (!f.expires_at || f.expires_at.getTime() < Date.now()),
});

export const serialize = (
  list: { student: UserRow; followers: FollowerRow[] }[],
): FollowerList => ({
  students: list.map(({ student, followers }) => ({
    student: { id: student.id, firstName: student.first_name },
    followers: followers.map(serializeFollower),
  })),
});
