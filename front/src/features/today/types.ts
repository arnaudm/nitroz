// Reflète api/app/features/today/today.dto.ts
export type Kind = 'new' | 'retry' | 'worksheet2' | 'review';
export type Step = 'lesson' | 'reminder' | 'worksheet' | 'result' | 'answer_key' | 'summary';
export type DayState = 'done' | 'missed' | 'broken' | 'rest' | 'upcoming';

export interface Session {
  status: 'done' | 'ongoing' | 'todo';
  kind: Kind;
  chapter: { code: string; title: string; subject: string; subjectName: string };
  stars: number;
  minutes: number;
  program: string[];
  exercises: { label: string; title: string; done: boolean }[];
  score: number | null;
  passed: boolean | null;
  step: Step | null;
}

export interface Today {
  firstName: string | null;
  date: string;
  // le bilan à passer et sa place dans la file du jour : il y tient le rang d'une séance
  placement: { code: string; name: string; position: number } | null;
  week: { done: number; planned: number };
  sessions: Session[];
  // ce que l'élève pourrait faire une fois ses séances du jour faites
  extra: Session | null;
  streak: {
    days: number;
    missesLeft: number;
    savedYesterday: boolean;
    week: { date: string; state: DayState; today: boolean }[];
  };
  reward: { label: string; sessionsLeft: number } | null;
}

export const KINDS: Record<Kind, { label: string; star: number }> = {
  new: { label: 'Nouveau chapitre', star: 1 },
  retry: { label: 'On refait la feuille 1', star: 1 },
  worksheet2: { label: 'Feuille 2', star: 2 },
  review: { label: 'Révision', star: 3 },
};

export const STEPS: Record<Step, string> = {
  lesson: 'Fiche de cours',
  reminder: 'À retenir',
  worksheet: 'Exercices',
  result: 'Résultat',
  answer_key: 'Corrigé',
  summary: 'Bilan',
};

export const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`;

// « Plutôt une autre matière ? » : reflète SubjectList dans api/app/features/today/today.dto.ts
export interface Subject {
  code: string;
  name: string;
  // le bilan d'entrée de la matière reste à passer : aucun chapitre ne s'y lance
  placement: boolean;
  started: number;
  proposedToday: boolean;
  // null : tout est acquis dans la matière
  proposal: Session | null;
  others: { code: string; title: string; stars: number }[];
}
