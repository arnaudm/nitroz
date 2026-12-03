import type { TeamCard } from './team.service';

// « Ma team » : ce que chacun a fait de sa semaine, sans notes, ni étoiles, ni chapitres
export interface Team {
  today: string;
  cards: TeamCard[];
}
