import { Model } from '@igojs/db';

// Une récompense prévue par un parent, atteinte au bout de `at_session` séances
// terminées. L'élève la voit : rien n'est caché.
export interface RewardRow {
  id: number;
  student_id: number;
  label: string;
  at_session: number;
  created_by: number | null;
  created_at: Date;
  reached_at: Date | null;
  reached_session_id: number | null;
  given_at: Date | null;
}

class Reward extends Model<RewardRow>({
  table: 'rewards',
  columns: [
    'id',
    'student_id',
    'label',
    'at_session',
    'created_by',
    'created_at',
    'reached_at',
    'reached_session_id',
    'given_at',
  ],
}) {}

export default Reward;
