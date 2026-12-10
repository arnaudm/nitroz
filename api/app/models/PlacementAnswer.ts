import { Model } from '@igojs/db';

import type { AnswerValue } from './Answer';

// Une réponse du bilan d'entrée (US-59). Une ligne existe dès que la question a été
// présentée, même laissée vide : c'est ce qui dit où reprendre un bilan interrompu.

export interface PlacementAnswerRow {
  student_id: number;
  track: string;
  subject: string;
  // l'identifiant écrit dans la marque : « ex4-b »
  question_id: string;
  exercise: number;
  value: AnswerValue | null;
  correct: boolean | null;
  // null quand le temps n'a pas pu être mesuré : rien n'est alors classé « reconstruit »
  response_ms: number | null;
}

class PlacementAnswer extends Model<PlacementAnswerRow>({
  table: 'placement_answers',
  primary: ['student_id', 'track', 'subject', 'question_id'],
  columns: [
    'student_id',
    'track',
    'subject',
    'question_id',
    'exercise',
    { name: 'value', type: 'json' },
    { name: 'correct', type: 'boolean' },
    'response_ms',
  ],
}) {}

export default PlacementAnswer;
