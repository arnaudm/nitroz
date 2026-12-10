import { z } from 'zod';

import type { Access } from '../../models/Follower';
import type { Role } from '../../models/User';

// Le tableau de bord de l'éditeur : des nombres seulement, aucun nom ni aucune adresse
export interface Dashboard {
  signups: {
    total: number;
    // par classe, de la plus jeune à la plus âgée : « 4ème : 0 », « 3ème : 42 »
    classes: { label: string; count: number }[];
    // depuis lundi, heure de Paris
    thisWeek: number;
    // depuis la première inscription, par semaine (le lundi)
    weeks: { week: string; count: number }[];
    consent: number;
    adults: number;
    // les adultes invités en plus du parent prévenu
    invitedAdults: number;
  };
  activity: {
    active7: number;
    // les séances terminées, jour par jour, sur 30 jours
    days: { day: string; count: number }[];
    neverStarted: number;
    deletionWarned: number;
  };
  success: {
    // null tant qu'aucune feuille n'est notée sur 30 jours
    firstTryRate: number | null;
    firstTries: number;
    blocked: { chapter: string; students: number }[];
  };
  content: {
    questions: { place: string; label: string; answers: number; rate: number }[];
    confusions: { chapter: string; label: string; count: number }[];
    aiUngraded: number;
    // les erreurs signalées dans les fiches, pas encore traitées
    openReports: number;
  };
}

export const SearchQuery = z.object({ q: z.string().trim().min(2).max(100) });
export const AccountId = z.object({ id: z.coerce.number().int().positive() });

const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: 'Cette adresse e-mail n’a pas l’air complète.' }));

export const EmailBody = z.object({ email });
export const TrackBody = z.object({ track: z.string().min(1) });
// l'adresse du compte, retapée pour confirmer la suppression
export const DeleteBody = z.object({ email: z.string().min(1) });

// Un compte trouvé : de quoi le reconnaître, rien de plus
export interface AccountRow {
  id: number;
  // null sur un compte rattaché (US-58)
  email: string | null;
  firstName: string | null;
  role: Role;
  programme: string | null;
  createdAt: string;
  // dernière visite, ou dernière connexion
  lastSeenAt: string | null;
}

export interface AccountList {
  accounts: AccountRow[];
}

export interface AccountDetail extends AccountRow {
  // un adulte : les élèves qu'il suit
  students: { id: number; firstName: string | null; access: Access }[];
  // un élève : l'accord du parent, qui le suit, sa séance en cours, ses séances et étoiles
  student: {
    consent: { givenAt: string | null; reminders: number; pending: boolean };
    followers: { email: string; access: Access; status: string; consent: boolean }[];
    ongoing: { chapter: string; step: string } | null;
    sessions: number;
    stars: number;
  } | null;
}

export const ReportsQuery = z.object({ handled: z.enum(['oui', 'non']).default('non') });
export const ReportId = z.object({ id: z.coerce.number().int().positive() });
export const ReportBody = z.object({ handled: z.boolean() });

// Une erreur signalée dans une fiche : où, quoi, et le compte qui l'a signalée
export interface ReportRow {
  id: number;
  createdAt: string;
  chapter: string;
  sheet: string;
  question: { label: string; given: string; expected: string } | null;
  message: string;
  accountId: number;
  role: Role;
  handled: boolean;
}

export interface ReportList {
  reports: ReportRow[];
}
