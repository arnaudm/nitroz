// Reflète api/app/features/admin/admin.dto.ts
export interface Dashboard {
  signups: {
    total: number;
    classes: { label: string; count: number }[];
    thisWeek: number;
    weeks: { week: string; count: number }[];
    consent: number;
    adults: number;
    invitedAdults: number;
  };
  activity: {
    active7: number;
    days: { day: string; count: number }[];
    neverStarted: number;
    deletionWarned: number;
  };
  success: {
    firstTryRate: number | null;
    firstTries: number;
    blocked: { chapter: string; students: number }[];
  };
  content: {
    questions: { place: string; label: string; answers: number; rate: number }[];
    confusions: { chapter: string; label: string; count: number }[];
    aiUngraded: number;
  };
}
