import { z } from 'zod';

import type { Access } from '../../models/Follower';

export const TokenParams = z.object({
  token: z.string().min(1).max(100),
});

// Ce que voit la personne invitée, avant de se connecter : jamais l'adresse de l'élève
export interface Invitation {
  student: { firstName: string; avatar: string | null };
  access: Access;
  // le parent prévenu à l'inscription : accepter vaut accord, refuser supprime le compte
  consent: boolean;
  // l'élève a invité lui-même, ou un adulte en suivi complet l'a fait
  byStudent: boolean;
}

export const serialize = (invitation: Invitation): Invitation => ({
  student: { firstName: invitation.student.firstName, avatar: invitation.student.avatar },
  access: invitation.access,
  consent: invitation.consent,
  byStudent: invitation.byStudent,
});
