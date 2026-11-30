import { z } from 'zod';

import type { Access } from '../../models/Follower';

export const TokenParams = z.object({
  token: z.string().min(1).max(100),
});

// Ce que voit la personne invitée, avant de se connecter : jamais l'adresse de l'élève
export interface Invitation {
  // programme : la classe de l'élève, « 4ème », « 3ème »
  student: { firstName: string; avatar: string | null; programme: string };
  access: Access;
  // le parent prévenu à l'inscription : accepter vaut accord, refuser supprime le compte
  consent: boolean;
  // l'élève a invité lui-même, ou un adulte en suivi complet l'a fait
  byStudent: boolean;
}

export const serialize = (invitation: Invitation): Invitation => ({
  student: {
    firstName: invitation.student.firstName,
    avatar: invitation.student.avatar,
    programme: invitation.student.programme,
  },
  access: invitation.access,
  consent: invitation.consent,
  byStudent: invitation.byStudent,
});
