import { Model } from '@igojs/db';

export interface AttemptRow {
  id: number;
  study_session_id: number;
  number: number;
  submitted_at: Date | null;
  score: number | null;
  passed: boolean | null;
}

class Attempt extends Model<AttemptRow>({
  table: 'attempts',
  columns: [
    'id',
    'study_session_id',
    'number',
    'submitted_at',
    'score',
    { name: 'passed', type: 'boolean' },
  ],
}) {}

export default Attempt;
