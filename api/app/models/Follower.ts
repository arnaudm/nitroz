import { Model } from '@igojs/db';

export type FollowerRole = 'parent' | 'relative';
export type FollowerStatus = 'invited' | 'accepted' | 'removed';

// Le parent donné à l'inscription est une ligne comme les autres, avec consent.
export interface FollowerRow {
  id: number;
  student_id: number;
  user_id: number | null;
  email: string;
  invited_as: FollowerRole;
  consent: boolean;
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
    'invited_as',
    { name: 'consent', type: 'boolean' },
    'status',
    'invited_by',
    'token_hash',
    'expires_at',
    'accepted_at',
    'created_at',
  ],
}) {}

export default Follower;
