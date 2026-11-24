import { Model } from '@igojs/db';

import type { StudySessionKind } from './StudySession';

// Recalculable depuis study_sessions et attempts : un cache, pas la source de vérité.
export interface ChapterProgressRow {
  student_id: number;
  track: string;
  chapter: string;
  stars: number;
  next_kind: StudySessionKind | null;
  due_on: Date | null;
  started_at: Date;
  updated_at: Date;
}

class ChapterProgress extends Model<ChapterProgressRow>({
  table: 'chapter_progress',
  primary: ['student_id', 'track', 'chapter'],
  columns: [
    'student_id',
    'track',
    'chapter',
    'stars',
    'next_kind',
    'due_on',
    'started_at',
    'updated_at',
  ],
}) {}

export default ChapterProgress;
