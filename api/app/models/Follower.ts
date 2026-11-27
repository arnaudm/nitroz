import { Model } from '@igojs/db';

// Suivi complet, ou encouragement : la semaine, la série, les chapitres et leurs étoiles
export const ACCESS = ['full', 'encouragement'] as const;
export type Access = (typeof ACCESS)[number];
export type FollowerStatus = 'invited' | 'accepted' | 'removed';

// Le parent donné à l'inscription est une ligne comme les autres, avec consent.
export interface FollowerRow {
  id: number;
  student_id: number;
  user_id: number | null;
  email: string;
  // toujours `full` pour le parent prévenu à l'inscription (`consent`)
  access: Access;
  consent: boolean;
  // relances du parent prévenu à l'inscription, déjà parties
  reminders: number;
  status: FollowerStatus;
  invited_by: number | null;
  token_hash: string | null;
  expires_at: Date | null;
  accepted_at: Date | null;
  created_at: Date;
}

class Follower extends Model<FollowerRow>({
  table: 'followers',
  columns: [
    'id',
    'student_id',
    'user_id',
    'email',
    'access',
    { name: 'consent', type: 'boolean' },
    'reminders',
    'status',
    'invited_by',
    'token_hash',
    'expires_at',
    'accepted_at',
    'created_at',
  ],
}) {}

export default Follower;
