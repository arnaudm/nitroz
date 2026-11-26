import { Model } from '@igojs/db';

export type GradedBy = 'rule' | 'ai' | 'carried_over';

// Le texte saisi, ou les rangs des cases cochées.
export type AnswerValue = string | number[];

export interface AnswerRow {
  id: number;
  attempt_id: number;
  question_ref: string;
  question_label: string;
  value: AnswerValue | null;
  correct: boolean | null;
  graded_by: GradedBy | null;
  ai_feedback: string | null;
  updated_at: Date;
}

class Answer extends Model<AnswerRow>({
  table: 'answers',
  columns: [
    'id',
    'attempt_id',
    'question_ref',
    'question_label',
    { name: 'value', type: 'json' },
    { name: 'correct', type: 'boolean' },
    'graded_by',
    'ai_feedback',
    'updated_at',
  ],
}) {}

export default Answer;
