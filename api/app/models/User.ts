import { Model } from '@igojs/db';

// Un élève, ou un adulte qui suit des élèves : ce qu'il voit dépend de `followers.access`
export type Role = 'student' | 'follower';

export const AVATARS = [
  'fox',
  'cat',
  'panda',
  'wolf',
  'lion',
  'tiger',
  'bear',
  'koala',
  'monkey',
  'owl',
  'eagle',
  'penguin',
  'frog',
  'turtle',
  'octopus',
  'shark',
  'unicorn',
  'dragon',
  'dino',
  'robot',
  'alien',
  'ghost',
  'ninja',
  'astronaut',
] as const;

// Les colonnes « élève seulement » restent NULL pour un adulte.
export interface UserRow {
  id: number;
  role: Role;
  // NULL sur un compte rattaché : il n'entre que par l'adulte qui le porte
  email: string | null;
  first_name: string | null;
  created_at: Date;
  last_login_at: Date | null;
  last_seen_at: Date | null;
  deletion_warned_at: Date | null;
  deletion_reminded_at: Date | null;
  track: string | null;
  avatar: string | null;
  friend_code: string | null;
  // l'élève du lien d'ami de l'inscription, en attente du premier lien de connexion
  signup_friend_id: number | null;
  parent_consent_at: Date | null;
  // l'adulte qui porte ce compte rattaché (US-58) ; NULL pour un élève autonome
  linked_to: number | null;
  onboarded_at: Date | null;
}

// Un élève sans adresse, créé par un adulte : il n'entre que par lui. Lui poser
// une adresse et effacer `linked_to` en fait un compte autonome, sans rien déplacer.
export const isLinked = (user: Pick<UserRow, 'linked_to'>) => user.linked_to !== null;

class User extends Model<UserRow>({
  table: 'users',
  columns: [
    'id',
    'role',
    'email',
    'first_name',
    'created_at',
    'last_login_at',
    'last_seen_at',
    'deletion_warned_at',
    'deletion_reminded_at',
    'track',
    'avatar',
    'friend_code',
    'signup_friend_id',
    'parent_consent_at',
    'linked_to',
    'onboarded_at',
  ],
}) {}

export default User;
