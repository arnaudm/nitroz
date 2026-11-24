import { Model } from '@igojs/db';

export type Role = 'student' | 'parent' | 'relative';

export const AVATARS = ['fox', 'cat', 'panda', 'robot', 'dragon', 'octopus'] as const;

// Les colonnes « élève seulement » restent NULL pour un parent ou un proche.
export interface UserRow {
  id: number;
  role: Role;
  email: string;
  first_name: string | null;
  created_at: Date;
  last_login_at: Date | null;
  track: string | null;
  avatar: string | null;
  parent_consent_at: Date | null;
  onboarded_at: Date | null;
  sounds: boolean | null;
  reduced_motion: boolean | null;
}

class User extends Model<UserRow>({
  table: 'users',
  columns: [
    'id',
    'role',
    'email',
    'first_name',
    'created_at',
    'last_login_at',
    'track',
    'avatar',
    'parent_consent_at',
    'onboarded_at',
    { name: 'sounds', type: 'boolean' },
    { name: 'reduced_motion', type: 'boolean' },
  ],
}) {}

export default User;
