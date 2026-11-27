// Reflète api/app/features/error-reports/error-reports.dto.ts
export type Sheet = 'cours' | 'feuille-1' | 'feuille-2' | 'corrige-1' | 'corrige-2';

export interface ErrorReport {
  chapter: string;
  sheet: Sheet;
  question?: string;
  message: string;
}
