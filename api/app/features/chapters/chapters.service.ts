import fs from 'node:fs';
import path from 'node:path';

import type { Instance } from '@igojs/db';

import Attempt from '../../models/Attempt';
import ChapterProgress from '../../models/ChapterProgress';
import StudySession from '../../models/StudySession';
import type { StudySessionKind } from '../../models/StudySession';
import type { UserRow } from '../../models/User';
import { parisTodayYmd, toYmd } from '../../shared/dates';
import { setAsideChapters } from '../today/set-aside.service';
import { getChapterContent } from '../tracks/chapters.service';
import { findChaptersDir, getTrack } from '../tracks/tracks.service';

// Les chapitres de l'élève : ceux qu'il a commencés, et le détail d'un chapitre

// Les PDF à imprimer : la fiche et les feuilles, jamais le corrigé
export const PRINTABLE: Record<string, string> = {
  '1-cours.pdf': 'Fiche de cours',
  '2-feuille-1.pdf': 'Feuille d’exercices 1',
  '4-feuille-2.pdf': 'Feuille d’exercices 2',
};

export const printablePath = (track: string, code: string, name: string) => {
  if (!(name in PRINTABLE)) {
    return null;
  }
  const chapter = getTrack(track)
    ?.subjects.flatMap((s) => s.chapters)
    .find((c) => c.code === code);
  if (!chapter?.available || !chapter.dir) {
    return null;
  }
  const file = path.join(findChaptersDir(), track, chapter.dir, name);
  return fs.existsSync(file) ? file : null;
};

// Le corrigé imprimé d'une feuille : réservé aux adultes, une fois la feuille faite (US-36)
export const ANSWER_KEY_PDF: Record<1 | 2, string> = { 1: '3-corrige-1.pdf', 2: '5-corrige-2.pdf' };

export const answerKeyPdfPath = (track: string, code: string, worksheet: 1 | 2) => {
  const chapter = getTrack(track)
    ?.subjects.flatMap((s) => s.chapters)
    .find((c) => c.code === code);
  if (!chapter?.available || !chapter.dir) {
    return null;
  }
  const file = path.join(findChaptersDir(), track, chapter.dir, ANSWER_KEY_PDF[worksheet]);
  return fs.existsSync(file) ? file : null;
};

const ongoingOf = (studentId: number) =>
  StudySession.where({ student_id: studentId, finished_at: null, abandoned_at: null }).first();

// Les chapitres commencés : avec une progression, ou une première séance en cours
export const listChapters = async (student: Instance<UserRow>) => {
  const track = student.track ?? '';
  const [rows, ongoing] = await Promise.all([
    ChapterProgress.where({ student_id: student.id, track }).list(),
    ongoingOf(student.id),
  ]);
  const aside = await setAsideChapters(student.id, rows, parisTodayYmd());
  const codes = new Set(rows.map((r) => r.chapter));
  if (ongoing && ongoing.track === track) {
    codes.add(ongoing.chapter);
  }
  return [...codes]
    .toSorted()
    .map((code) => {
      const content = getChapterContent(track, code);
      const progress = rows.find((r) => r.chapter === code);
      return (
        content && {
          content,
          stars: progress?.stars ?? 0,
          next: progress ? nextOf(progress.next_kind, progress.due_on) : null,
          setAside: aside.has(code),
          mastered: !!progress && progress.next_kind === null,
          ongoing: ongoing?.chapter === code,
        }
      );
    })
    .filter((c) => c !== null);
};

const nextOf = (kind: StudySessionKind | null, dueOn: Date | null) =>
  kind ? { kind, dueOn: dueOn ? toYmd(dueOn) : null } : null;

// L'étoile que gagne une séance réussie, selon son type
const STAR_OF: Record<StudySessionKind, 1 | 2 | 3> = { new: 1, retry: 1, worksheet2: 2, review: 3 };

export const chapterDetail = async (student: Instance<UserRow>, code: string) => {
  const track = student.track ?? '';
  const content = getChapterContent(track, code);
  if (!content) {
    return null;
  }
  const [progress, sessions, ongoing] = await Promise.all([
    ChapterProgress.where({ student_id: student.id, track, chapter: code }).first(),
    StudySession.where({ student_id: student.id, track, chapter: code }).list(),
    ongoingOf(student.id),
  ]);
  const finished = sessions
    .filter((s) => s.finished_at && s.day)
    .toSorted((a, b) => a.finished_at!.getTime() - b.finished_at!.getTime());

  // chaque séance terminée, avec son dernier essai
  const history: {
    date: string;
    kind: StudySessionKind;
    worksheet: number;
    attempts: number;
    score: number | null;
    passed: boolean;
  }[] = [];
  for (const s of finished) {
    const attempt = await Attempt.where({ study_session_id: s.id }).order('number desc').first();
    history.push({
      date: toYmd(s.day!),
      kind: s.kind,
      worksheet: s.worksheet,
      attempts: attempt?.number ?? 0,
      score: attempt?.score ?? null,
      // une feuille non notée compte comme réussie
      passed: attempt?.passed !== false,
    });
  }

  // chaque étoile : la première séance réussie qui l'a gagnée
  const stars = ([1, 2, 3] as const).map((star) => {
    const won = history.find((h) => h.passed && STAR_OF[h.kind] === star);
    return won ? { star, worksheet: won.worksheet, date: won.date, score: won.score } : null;
  });

  const kind: StudySessionKind | null = progress ? progress.next_kind : 'new';
  return {
    today: parisTodayYmd(),
    content,
    stars: progress?.stars ?? 0,
    starsWon: stars,
    next: progress ? nextOf(progress.next_kind, progress.due_on) : null,
    setAside: progress
      ? (await setAsideChapters(student.id, [progress], parisTodayYmd())).has(code)
      : false,
    started: !!progress || ongoing?.chapter === code,
    mastered: kind === null,
    ongoing: ongoing?.chapter === code,
    history: history.toReversed(),
    pdfs: Object.entries(PRINTABLE)
      .filter(([name]) => printablePath(track, code, name))
      .map(([name, label]) => ({
        label,
        url: `/api/tracks/${track}/chapters/${code}/pdf/${name}`,
      })),
  };
};
