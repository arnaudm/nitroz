// Reflète api/app/features/accounts/accounts.dto.ts
// Un élève, ou un adulte qui suit des élèves
export type Role = 'student' | 'follower';

export interface Me {
  id: number;
  role: Role;
  // null sur un compte rattaché, qui n'a pas d'adresse (US-58)
  email: string | null;
  firstName: string | null;
  avatar: string | null;
  onboarded: boolean;
  // l'éditeur du site : « Administration » dans son compte
  admin: boolean;
  // renseigné quand un adulte agit depuis l'espace de son enfant (US-58)
  actingFor: { childFirstName: string | null } | null;
}

export interface SignUp {
  firstName: string;
  email: string;
  parentEmail: string;
  // absente tant que la classe n'est pas choisie : le serveur la demande
  track?: string;
  dataNoticeRead: boolean;
  // le code du lien d'ami qui a mené ici (US-53)
  friendCode?: string;
}

export interface SignUpAdult {
  firstName: string;
  email: string;
  dataNoticeRead: boolean;
}

export const AVATARS = [
  { code: 'fox', emoji: '🦊', label: 'Renard' },
  { code: 'cat', emoji: '🐱', label: 'Chat' },
  { code: 'panda', emoji: '🐼', label: 'Panda' },
  { code: 'wolf', emoji: '🐺', label: 'Loup' },
  { code: 'lion', emoji: '🦁', label: 'Lion' },
  { code: 'tiger', emoji: '🐯', label: 'Tigre' },
  { code: 'bear', emoji: '🐻', label: 'Ours' },
  { code: 'koala', emoji: '🐨', label: 'Koala' },
  { code: 'monkey', emoji: '🐵', label: 'Singe' },
  { code: 'owl', emoji: '🦉', label: 'Hibou' },
  { code: 'eagle', emoji: '🦅', label: 'Aigle' },
  { code: 'penguin', emoji: '🐧', label: 'Manchot' },
  { code: 'frog', emoji: '🐸', label: 'Grenouille' },
  { code: 'turtle', emoji: '🐢', label: 'Tortue' },
  { code: 'octopus', emoji: '🐙', label: 'Pieuvre' },
  { code: 'shark', emoji: '🦈', label: 'Requin' },
  { code: 'unicorn', emoji: '🦄', label: 'Licorne' },
  { code: 'dragon', emoji: '🐲', label: 'Dragon' },
  { code: 'dino', emoji: '🦖', label: 'Dinosaure' },
  { code: 'robot', emoji: '🤖', label: 'Robot' },
  { code: 'alien', emoji: '👽', label: 'Extraterrestre' },
  { code: 'ghost', emoji: '👻', label: 'Fantôme' },
  { code: 'ninja', emoji: '🥷', label: 'Ninja' },
  { code: 'astronaut', emoji: '🧑‍🚀', label: 'Astronaute' },
] as const;

export const WEEKDAYS = [
  { code: 'mon', label: 'lundi' },
  { code: 'tue', label: 'mardi' },
  { code: 'wed', label: 'mercredi' },
  { code: 'thu', label: 'jeudi' },
  { code: 'fri', label: 'vendredi' },
  { code: 'sat', label: 'samedi' },
  { code: 'sun', label: 'dimanche' },
] as const;

export type Weekday = (typeof WEEKDAYS)[number]['code'];

export interface Onboarding {
  avatar: string;
  days: Weekday[];
}

export interface Settings {
  firstName: string;
  avatar: string | null;
  days: Weekday[];
  // la classe, choisie à l'inscription : elle ne se change pas ensuite
  programme: string | null;
}

// L'espace où arrive un compte qui vient de se connecter
export const homeOf = (me: Me) => {
  if (me.role === 'follower') {
    return '/famille';
  }
  return me.onboarded ? '/aujourdhui' : '/bienvenue';
};
