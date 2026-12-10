import { z } from 'zod';

import { CHAPTER_CODE } from '../../shared/chapter-codes';
import type { Cycle, Track as TrackContent } from './tracks.service';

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
  cycle: Cycle;
  // vide pour une classe sans examen
  exam: string;
  subjects: Subject[];
}

export interface TrackList {
  tracks: Track[];
}

export const serialize = (track: TrackContent): Track => ({
  code: track.code,
  name: track.name,
  programme: track.programme,
  cycle: track.cycle,
  exam: track.exam,
  // une matière sans chapitre n'existe pas encore pour le parcours : la servir
  // ferait compter des matières vides (« dans les 8 matières »)
  subjects: track.subjects
    .filter((subject) => subject.chapters.length > 0)
    .map((subject) => ({
      code: subject.code,
      name: subject.name,
      chapters: subject.chapters.map((chapter) => ({ code: chapter.code, name: chapter.name })),
    })),
});

export const FigureParams = z.object({
  track: z.string().regex(/^[\w-]+$/),
  code: z.string().regex(CHAPTER_CODE),
  name: z.string(),
});
