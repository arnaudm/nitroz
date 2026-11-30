import { Model } from '@igojs/db';

// Une erreur signalée dans une fiche, par un élève ou un adulte qui le suit
export interface ErrorReportRow {
  id: number;
  user_id: number;
  track: string;
  chapter: string;
  // « cours », « feuille-1 », « corrige-2 »…
  sheet: string;
  question_ref: string | null;
  question_label: string | null;
  given_answer: string | null;
  expected_answer: string | null;
  message: string;
  created_at: Date;
  // traité par l'éditeur
  handled_at: Date | null;
}

class ErrorReport extends Model<ErrorReportRow>({
  table: 'error_reports',
  columns: [
    'id',
    'user_id',
    'track',
    'chapter',
    'sheet',
    'question_ref',
    'question_label',
    'given_answer',
    'expected_answer',
    'message',
    'created_at',
    'handled_at',
  ],
}) {}

export default ErrorReport;
