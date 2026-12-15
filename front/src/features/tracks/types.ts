// Reflète api/app/features/tracks/tracks.dto.ts
export interface Chapter {
  code: string;
  name: string;
}

export interface Subject {
  code: string;
  name: string;
  chapters: Chapter[];
}

export type Cycle = 'primaire' | 'college' | 'lycee';

export interface Track {
  code: string;
  name: string;
  // la classe : « 4ème », « 3ème »
  programme: string;
  cycle: Cycle;
  // vide pour une classe sans examen
  exam: string;
  subjects: Subject[];
}

export interface TrackList {
  tracks: Track[];
}

export const chapterCount = (track: Track) =>
  track.subjects.reduce((n, subject) => n + subject.chapters.length, 0);

// Une classe absente de cette liste se range après les autres et se nomme sans
// article : mieux vaut « de 1ère » qu'un genre deviné.
const PROGRAMMES: { programme: string; feminin: boolean }[] = [
  { programme: 'CM1', feminin: false },
  { programme: 'CM2', feminin: false },
  { programme: '6ème', feminin: true },
  { programme: '5ème', feminin: true },
  { programme: '4ème', feminin: true },
  { programme: '3ème', feminin: true },
  { programme: '2nde', feminin: true },
];

// Toutes les classes du site, ouvertes ou non : le choix de la classe les montre toutes
export const CLASSES = PROGRAMMES.map((p) => p.programme);

// « 2026-2027 », lu dans le code du parcours (« 3eme-2026-2027 ») ; null s'il n'en porte pas
export const schoolYearOf = (track: Pick<Track, 'code'>) =>
  /(\d{4}-\d{4})$/.exec(track.code)?.[1] ?? null;

const rank = (track: Track) => {
  const i = PROGRAMMES.findIndex((p) => p.programme === track.programme);
  return i === -1 ? PROGRAMMES.length : i;
};

export const byAge = (tracks: Track[]) => tracks.toSorted((a, b) => rank(a) - rank(b));

const feminin = (programme: string) => PROGRAMMES.find((p) => p.programme === programme)?.feminin;

// « la 3ème », « le CM1 ». Une classe inconnue se nomme nue : « 1ère ».
export const laClasse = (programme: string) => {
  const f = feminin(programme);
  return f === undefined ? programme : `${f ? 'la' : 'le'} ${programme}`;
};

// « de la 3ème », « du CM1 », et « de 1ère » pour une classe inconnue
export const deLaClasse = (programme: string) => {
  const f = feminin(programme);
  if (f === undefined) {
    return `de ${programme}`;
  }
  return f ? `de la ${programme}` : `du ${programme}`;
};

// « à la 3ème », « au CM1 », et « à 1ère » pour une classe inconnue
export const aLaClasse = (programme: string) => {
  const f = feminin(programme);
  if (f === undefined) {
    return `à ${programme}`;
  }
  return f ? `à la ${programme}` : `au ${programme}`;
};
