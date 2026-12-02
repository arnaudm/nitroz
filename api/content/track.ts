import path from 'node:path';

import { findChaptersDir, getTrack } from '../app/features/tracks/tracks.service';
import { problemsOf } from './declared-checks';
import type { Problem } from './declared-checks';
import { loadDeclaredChapter } from './declared-sheet';
import type { DeclaredChapter } from './declared-sheet';

// Un parcours lu en entier, comme le site le lit : ses chapitres et ce que le test des
// fiches y trouve

export interface TrackContent {
  code: string;
  chapters: DeclaredChapter[];
  // les erreurs et les défauts des vérifications 1 à 17
  problems: Problem[];
  // les identifiants qui existent : feuilles, exercices et questions
  refs: Set<string>;
}

export const toReviewFile = (code: string) => path.join(findChaptersDir(), code, 'a-reprendre.tsv');

export const refsOf = (chapters: DeclaredChapter[]) =>
  new Set(
    chapters.flatMap((c) =>
      c.sheets.flatMap((s) => [
        `${c.code}-f${s.worksheet}`,
        ...s.questions.flatMap((q) => [q.question.ref, q.question.ref.replace(/-[a-z]+$/, '')]),
      ]),
    ),
  );

export const readTrackContent = (code: string): TrackContent => {
  const track = getTrack(code);
  if (!track) {
    throw new Error(`parcours inconnu : ${code}`);
  }
  const chapters = track.subjects
    .flatMap((s) => s.chapters)
    .filter((c) => c.available && c.dir)
    .map((c) => loadDeclaredChapter(c.code, path.join(findChaptersDir(), code, c.dir!)));
  return { code, chapters, problems: chapters.flatMap(problemsOf), refs: refsOf(chapters) };
};
