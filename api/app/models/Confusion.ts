import { Model } from '@igojs/db';

export interface ConfusionRow {
  id: number;
  student_id: number;
  track: string;
  chapter: string;
  box_ref: string;
  box_label: string;
  level: 1 | 2;
  created_at: Date;
  seen_by_parent_at: Date | null;
}

class Confusion extends Model<ConfusionRow>({
  table: 'confusions',
  columns: [
    'id',
    'student_id',
    'track',
    'chapter',
    'box_ref',
    'box_label',
    'level',
    'created_at',
    'seen_by_parent_at',
  ],
}) {}

export default Confusion;
