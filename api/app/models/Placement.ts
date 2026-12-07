import { Model } from '@igojs/db';

// Le bilan d'entrée d'un élève dans une matière d'un parcours (US-59).
// `raised` est figé à la fin : l'ordre des chapitres ne change plus si le bilan est réécrit.

export type RaisedCause = 'missed' | 'slow';

export interface RaisedChapter {
  exercise: number;
  chapter: string;
  cause: RaisedCause;
}

export interface PlacementRow {
  student_id: number;
  track: string;
  subject: string;
  raised: RaisedChapter[] | null;
  started_at: Date;
  finished_at: Date | null;
}

class Placement extends Model<PlacementRow>({
  table: 'placements',
  primary: ['student_id', 'track', 'subject'],
  columns: [
    'student_id',
    'track',
    'subject',
    { name: 'raised', type: 'json' },
    'started_at',
    'finished_at',
  ],
}) {}

export default Placement;
