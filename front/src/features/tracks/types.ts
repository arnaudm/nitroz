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

export interface Track {
  code: string;
  name: string;
  // la classe : « 4ème », « 3ème »
  programme: string;
  // vide pour une classe sans examen
  exam: string;
  subjects: Subject[];
}

export interface TrackList {
  tracks: Track[];
}

export const chapterCount = (track: Track) =>
  track.subjects.reduce((n, subject) => n + subject.chapters.length, 0);
