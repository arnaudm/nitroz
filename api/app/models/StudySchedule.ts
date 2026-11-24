import { Model } from '@igojs/db';

export const WEEKDAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
export type Weekday = (typeof WEEKDAYS)[number];

// Les jours en vigueur une date donnée sont ceux dont `since` est le plus récent.
export interface StudyScheduleRow {
  id: number;
  student_id: number;
  days: Weekday[];
  since: Date;
}

class StudySchedule extends Model<StudyScheduleRow>({
  table: 'study_schedules',
  columns: ['id', 'student_id', { name: 'days', type: 'array' }, 'since'],
}) {}

export default StudySchedule;
