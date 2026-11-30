// Le tableau de bord de l'éditeur : des nombres seulement, aucun nom ni aucune adresse
export interface Dashboard {
  signups: {
    total: number;
    // par classe, de la plus jeune à la plus âgée : « 4ème : 0 », « 3ème : 42 »
    classes: { label: string; count: number }[];
    // depuis lundi, heure de Paris
    thisWeek: number;
    // depuis la première inscription, par semaine (le lundi)
    weeks: { week: string; count: number }[];
    consent: number;
    adults: number;
    // les adultes invités en plus du parent prévenu
    invitedAdults: number;
  };
  activity: {
    active7: number;
    // les séances terminées, jour par jour, sur 30 jours
    days: { day: string; count: number }[];
    neverStarted: number;
    deletionWarned: number;
  };
  success: {
    // null tant qu'aucune feuille n'est notée sur 30 jours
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
