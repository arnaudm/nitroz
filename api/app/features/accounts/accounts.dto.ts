import { z } from 'zod';

import { WEEKDAYS } from '../../models/StudySchedule';
import type { Weekday } from '../../models/StudySchedule';
import { AVATARS } from '../../models/User';
import type { Role, UserRow } from '../../models/User';
import { getTrack } from '../tracks/tracks.service';
import { isAdmin } from '../../shared/admin';

// Les messages s'affichent sous les champs : ils s'adressent à l'élève.
const email = (error: string) => z.string().trim().toLowerCase().pipe(z.email({ error }));

const avatar = z.enum(AVATARS, { error: 'Choisis un avatar.' });
const days = z
  .array(z.enum(WEEKDAYS))
  .min(1, { error: 'Choisis au moins un jour.' })
  .transform((list) => WEEKDAYS.filter((day) => list.includes(day)));
const firstName = z
  .string()
  .trim()
  .min(1, { error: 'Indique ton prénom.' })
  .max(80, { error: 'Ton prénom est trop long.' });

export const SignUp = z
  .object({
    firstName,
    email: email('Cette adresse e-mail n’a pas l’air complète.'),
    parentEmail: email('Cette adresse e-mail n’a pas l’air complète.'),
    track: z.string({ error: 'Choisis ta classe.' }).min(1, 'Choisis ta classe.'),
    dataNoticeRead: z.literal(true, { error: 'Coche la case pour continuer.' }),
    // le code du lien d'ami qui a mené à l'inscription (US-53)
    friendCode: z.string().max(20).optional(),
  })
  .refine((body) => body.email !== body.parentEmail, {
    path: ['parentEmail'],
    error: 'Indique l’adresse d’un parent, pas la tienne.',
  });

// L'adulte est vouvoyé : ses messages ne peuvent pas être ceux de l'élève (US-58).
export const SignUpAdult = z.object({
  firstName: z
    .string()
    .trim()
    .min(1, { error: 'Indiquez votre prénom.' })
    .max(80, { error: 'Votre prénom est trop long.' }),
  email: email('Cette adresse e-mail n’a pas l’air complète.'),
  dataNoticeRead: z.literal(true, { error: 'Cochez la case pour continuer.' }),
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
export const Onboarding = z.object({ avatar, days });

// Les réglages de l'élève
export const SaveSettings = z.object({
  firstName,
  avatar,
  days,
});

export interface Settings {
  firstName: string;
  avatar: string | null;
  days: Weekday[];
  // la classe, choisie à l'inscription : elle ne se change pas ensuite
  programme: string | null;
}

export const serializeSettings = (user: UserRow, current: Weekday[] | null): Settings => ({
  firstName: user.first_name ?? '',
  avatar: user.avatar,
  days: current ?? [],
  programme: user.track ? (getTrack(user.track)?.programme ?? null) : null,
});

export const ChangeEmail = z.object({
  email: email('Cette adresse e-mail n’a pas l’air complète.'),
});

export const ConfirmEmail = z.object({
  token: z.string().min(1).max(100),
});

// Le compte connecté. En session basculée (US-58), c'est l'enfant rattaché :
// l'espace élève est alors le sien, à l'identique, et `actingFor` porte la bande
// qui dit de qui c'est l'espace et comment en sortir.
export interface Me {
  id: number;
  role: Role;
  // null sur un compte rattaché, qui n'a pas d'adresse
  email: string | null;
  firstName: string | null;
  avatar: string | null;
  onboarded: boolean;
  // l'éditeur du site (ADMIN_EMAILS) : « Administration » dans son compte
  admin: boolean;
  // renseigné quand un adulte agit depuis l'espace de son enfant
  actingFor: { childFirstName: string | null } | null;
}

export const serializeMe = (user: UserRow, actingFor: UserRow | null = null): Me => ({
  id: user.id,
  role: user.role,
  email: user.email,
  firstName: user.first_name,
  avatar: user.avatar,
  onboarded: user.role !== 'student' || user.onboarded_at !== null,
  admin: isAdmin(user),
  actingFor: actingFor && { childFirstName: actingFor.first_name },
});
