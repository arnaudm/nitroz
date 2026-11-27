// Reflète api/app/features/accounts/accounts.dto.ts
export type Role = 'student' | 'parent' | 'relative';

export interface Me {
  id: number;
  role: Role;
  email: string;
  firstName: string | null;
  avatar: string | null;
  onboarded: boolean;
  reducedMotion: boolean;
}

export interface SignUp {
  firstName: string;
  email: string;
  parentEmail: string;
  track: string;
  dataNoticeRead: boolean;
}

export const AVATARS = [
  { code: 'fox', emoji: '🦊', label: 'Renard' },
  { code: 'cat', emoji: '🐱', label: 'Chat' },
  { code: 'panda', emoji: '🐼', label: 'Panda' },
  { code: 'robot', emoji: '🤖', label: 'Robot' },
  { code: 'dragon', emoji: '🐲', label: 'Dragon' },
  { code: 'octopus', emoji: '🐙', label: 'Pieuvre' },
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

// L'espace où arrive un compte qui vient de se connecter
export const homeOf = (me: Me) => {
  if (me.role === 'parent') {
    return '/famille';
  }
  if (me.role === 'relative') {
    return '/suivi';
  }
  return me.onboarded ? '/aujourdhui' : '/bienvenue';
};

export interface Settings {
  firstName: string;
  avatar: string | null;
  days: Weekday[];
  reducedMotion: boolean;
}
