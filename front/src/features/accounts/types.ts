// Reflète api/app/features/accounts/accounts.dto.ts
export type Role = 'student' | 'parent' | 'relative';

export interface Me {
  id: number;
  role: Role;
  firstName: string | null;
  avatar: string | null;
  onboarded: boolean;
}

export interface SignUp {
  firstName: string;
  email: string;
  parentEmail: string;
  track: string;
  dataNoticeRead: boolean;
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
