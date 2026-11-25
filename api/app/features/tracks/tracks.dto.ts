import { z } from 'zod';

import type { Track as TrackContent } from './tracks.service';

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

export const serialize = (track: TrackContent): Track => ({
  code: track.code,
  name: track.name,
  exam: track.exam,
  subjects: track.subjects.map((subject) => ({
    code: subject.code,
    name: subject.name,
    chapters: subject.chapters.map((chapter) => ({ code: chapter.code, name: chapter.name })),
  })),
});

export const FigureParams = z.object({
  track: z.string().regex(/^[\w-]+$/),
  code: z.string().regex(/^[A-Z]\d{2}$/),
  name: z.string(),
});
