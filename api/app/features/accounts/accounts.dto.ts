import { z } from 'zod';

import { WEEKDAYS } from '../../models/StudySchedule';
import { AVATARS } from '../../models/User';
import type { Role, UserRow } from '../../models/User';

// Les messages s'affichent sous les champs : ils s'adressent à l'élève.
const email = (error: string) => z.string().trim().toLowerCase().pipe(z.email({ error }));

export const SignUp = z
  .object({
    firstName: z
      .string()
      .trim()
      .min(1, { error: 'Indique ton prénom.' })
      .max(80, { error: 'Ton prénom est trop long.' }),
    email: email('Cette adresse e-mail n’a pas l’air complète.'),
    parentEmail: email('Cette adresse e-mail n’a pas l’air complète.'),
    track: z.string().min(1),
    dataNoticeRead: z.literal(true, { error: 'Coche la case pour continuer.' }),
  })
  .refine((body) => body.email !== body.parentEmail, {
    path: ['parentEmail'],
    error: 'Indique l’adresse d’un parent, pas la tienne.',
  });

export const SendLoginLink = z.object({
  email: email('Cette adresse e-mail n’a pas l’air complète.'),
});

export const LoginWithToken = z.object({
  token: z.string().min(1).max(100),
});

export const LoginWithCode = z.object({
  email: email('Cette adresse e-mail n’a pas l’air complète.'),
  code: z.string().regex(/^\d{6}$/, { error: 'Le code a 6 chiffres.' }),
});

// La bienvenue de l'élève : son avatar et ses jours de révision
export const Onboarding = z.object({
  avatar: z.enum(AVATARS, { error: 'Choisis un avatar.' }),
  days: z
    .array(z.enum(WEEKDAYS))
    .min(1, { error: 'Choisis au moins un jour.' })
    .transform((days) => WEEKDAYS.filter((day) => days.includes(day))),
});

// Le compte connecté
export interface Me {
  id: number;
  role: Role;
  firstName: string | null;
  avatar: string | null;
  onboarded: boolean;
}

export const serializeMe = (user: UserRow): Me => ({
  id: user.id,
  role: user.role,
  firstName: user.first_name,
  avatar: user.avatar,
  onboarded: user.role !== 'student' || user.onboarded_at !== null,
});
