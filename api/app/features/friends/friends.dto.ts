import { z } from 'zod';

import type { FriendView } from './friends.service';

export const AddFriend = z.object({
  code: z
    .string({ error: 'Tape le code de ton ami.' })
    .trim()
    .min(1, 'Tape le code de ton ami.')
    .max(20, 'Ce code ne marche pas. Vérifie-le avec ton ami.'),
});

export const FriendParams = z.object({
  id: z.coerce.number().int().positive(),
});

export const LinkParams = z.object({
  code: z.string().max(20),
});

export type Friend = FriendView;

// « Mes amis » : mon code, et mes amis, sans rien de leurs révisions
export interface FriendList {
  code: string;
  friends: Friend[];
}

export interface FriendCode {
  code: string;
}

export interface Added {
  friend: Friend;
  // déjà amis : rien n'a été créé
  already: boolean;
}

// Un lien d'ami ouvert : qui invite, et ce que la page peut proposer à qui l'ouvre
export interface FriendLink {
  code: string;
  firstName: string;
  avatar: string | null;
  // visiteur, élève (pas encore ami, déjà ami, son propre lien), ou adulte connecté
  relation: 'visitor' | 'none' | 'friend' | 'self' | 'adult';
  // l'invitant a déjà 30 amis
  full: boolean;
}
