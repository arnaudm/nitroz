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
    openReports: number;
  };
}

// Un compte trouvé : de quoi le reconnaître, rien de plus
export interface AccountRow {
  id: number;
  email: string;
  firstName: string | null;
  role: 'student' | 'follower';
  programme: string | null;
  createdAt: string;
  lastSeenAt: string | null;
}

export interface AccountDetail extends AccountRow {
  students: { id: number; firstName: string | null; access: 'full' | 'encouragement' }[];
  student: {
    consent: { givenAt: string | null; reminders: number; pending: boolean };
    followers: {
      email: string;
      access: 'full' | 'encouragement';
      status: string;
      consent: boolean;
    }[];
    ongoing: { chapter: string; step: string } | null;
    sessions: number;
    stars: number;
  } | null;
}

// Une erreur signalée dans une fiche : où, quoi, et le compte qui l'a signalée
export interface ReportRow {
  id: number;
  createdAt: string;
  chapter: string;
  sheet: string;
  question: { label: string; given: string; expected: string } | null;
  message: string;
  accountId: number;
  role: 'student' | 'follower';
  handled: boolean;
}
