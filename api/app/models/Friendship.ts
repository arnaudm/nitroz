import { Model } from '@igojs/db';

// Deux élèves amis : une ligne par paire, le plus petit identifiant dans `student_id`
export interface FriendshipRow {
  id: number;
  student_id: number;
  friend_id: number;
  created_at: Date;
}

class Friendship extends Model<FriendshipRow>({
  table: 'friendships',
  columns: ['id', 'student_id', 'friend_id', 'created_at'],
}) {}

export default Friendship;
