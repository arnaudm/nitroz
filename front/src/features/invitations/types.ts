// Reflète api/app/features/invitations/invitations.dto.ts
export type Access = 'full' | 'encouragement';

export interface Invitation {
  // programme : la classe de l'élève, « 4ème », « 3ème »
  student: { firstName: string; avatar: string | null; programme: string };
  access: Access;
  // le parent prévenu à l'inscription : accepter vaut accord, refuser supprime le compte
  consent: boolean;
  // l'élève a invité lui-même, ou un adulte en suivi complet l'a fait
  byStudent: boolean;
}
