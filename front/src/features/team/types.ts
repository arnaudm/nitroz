// Reflète api/app/features/team/team.dto.ts
export interface TeamCard {
  // l'amitié ; null pour ma propre carte
  id: number | null;
  firstName: string;
  avatar: string | null;
  sessions: number;
  // du lundi au dimanche : au moins une séance terminée
  days: boolean[];
  // seulement à partir de 2 jours
  streak: number | null;
}

export interface Team {
  today: string;
  cards: TeamCard[];
}
