import { Model } from '@igojs/db';

export type StudySessionKind = 'new' | 'retry' | 'worksheet2' | 'review';
export type StudySessionOrigin = 'suggested' | 'subject' | 'chosen';
export type StudySessionStep =
  | 'lesson'
  | 'reminder'
  | 'worksheet'
  | 'result'
  | 'answer_key'
  | 'summary';

// `ongoing` est une colonne générée par MySQL : absente du modèle, jamais écrite.
export interface StudySessionRow {
  id: number;
  student_id: number;
  track: string;
  chapter: string;
  worksheet: number;
  kind: StudySessionKind;
  origin: StudySessionOrigin;
  step: StudySessionStep;
  started_at: Date;
  lesson_read_at: Date | null;
  finished_at: Date | null;
  day: Date | null;
  abandoned_at: Date | null;
}

class StudySession extends Model<StudySessionRow>({
  table: 'study_sessions',
  columns: [
    'id',
    'student_id',
    'track',
    'chapter',
    'worksheet',
    'kind',
    'origin',
    'step',
    'started_at',
    'lesson_read_at',
    'finished_at',
    'day',
    'abandoned_at',
  ],
}) {}

export default StudySession;
