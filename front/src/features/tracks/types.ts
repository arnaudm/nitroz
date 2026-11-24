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
  exam: string;
  subjects: Subject[];
}

export interface TrackList {
  tracks: Track[];
}

export const chapterCount = (track: Track) =>
  track.subjects.reduce((n, subject) => n + subject.chapters.length, 0);
