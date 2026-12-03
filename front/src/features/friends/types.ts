import { AVATARS } from '@/features/accounts/types';

// Reflète api/app/features/friends/friends.dto.ts
export interface Friend {
  id: number;
  firstName: string;
  avatar: string | null;
}

export interface FriendList {
  code: string;
  friends: Friend[];
}

export interface Added {
  friend: Friend;
  already: boolean;
}

export interface FriendLink {
  code: string;
  firstName: string;
  avatar: string | null;
  relation: 'visitor' | 'none' | 'friend' | 'self' | 'adult';
  full: boolean;
}

export const MAX_FRIENDS = 30;

// L'adresse du lien d'ami, sur le site où l'on est
export const friendUrl = (code: string) => `${window.location.origin}/ami/${code}`;

export const avatarOf = (code: string | null) =>
  AVATARS.find((a) => a.code === code)?.emoji ?? '👋';
