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
  // mis de côté (US-62) : le jour du départ, et les séances terminées à ce moment-là
  set_aside_at: Date | null;
  set_aside_after: number | null;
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
    'set_aside_at',
    'set_aside_after',
    'started_at',
    'updated_at',
  ],
}) {}

export default ChapterProgress;
