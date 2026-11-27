import fs from 'node:fs';
import path from 'node:path';

import { reminderOf } from './reminder';
import { renderFiche } from './render';
import { toForm } from './worksheet';
import type { WorksheetForm } from './worksheet';
import { findChaptersDir, frontMatter, getTrack } from './tracks.service';
import type { SubjectCode } from './tracks.service';

// Ce qu'une séance montre d'un chapitre avant de le lancer, lu dans ses fiches

export interface Exercise {
  // « Exercice 2 »
  label: string;
  // « Additionner et soustraire des relatifs »
  title: string;
}

export interface Worksheet {
  minutes: number;
  exercises: Exercise[];
}

export interface ChapterContent {
  code: string;
  subject: SubjectCode;
  subjectName: string;
  title: string;
  // les parties de la fiche de cours : « Les priorités opératoires »…
  program: string[];
  worksheets: Partial<Record<1 | 2, Worksheet>>;
}

const SUPERSCRIPTS: Record<string, string> = { '2': '²', '3': '³' };

// Un titre de Markdown en texte lisible : sans $, *, ni numéro de partie
const plain = (heading: string) =>
  heading
    .replace(/\^(\d)/g, (_, d: string) => SUPERSCRIPTS[d] ?? `^${d}`)
    .replace(/[$*]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const headings = (text: string) =>
  [...text.matchAll(/^## (.+)$/gm)].map(([, heading]) => plain(heading));

const readWorksheet = (file: string): Worksheet | undefined => {
  if (!fs.existsSync(file)) {
    return undefined;
  }
  const text = fs.readFileSync(file, 'utf8');
  return {
    minutes: Number.parseInt(frontMatter(text).duree ?? '', 10) || 15,
    exercises: headings(text).map((heading) => {
      const m = heading.match(/^(Exercice \d+)\s*:\s*(.*)$/);
      return m ? { label: m[1], title: m[2] } : { label: heading, title: '' };
    }),
  };
};

const cache = new Map<string, ChapterContent | null>();

export const getChapterContent = (trackCode: string, code: string): ChapterContent | null => {
  const key = `${trackCode}/${code}`;
  if (cache.has(key)) {
    return cache.get(key)!;
  }
  const track = getTrack(trackCode);
  const subject = track?.subjects.find((s) => s.chapters.some((c) => c.code === code));
  const chapter = subject?.chapters.find((c) => c.code === code);
  let content: ChapterContent | null = null;
  if (subject && chapter?.available && chapter.dir) {
    const dir = path.join(findChaptersDir(), trackCode, chapter.dir);
    const lesson = fs.readFileSync(path.join(dir, 'cours.md'), 'utf8');
    content = {
      code,
      subject: subject.code,
      subjectName: subject.name,
      title: frontMatter(lesson).titre || chapter.name,
      program: headings(lesson).map((h) => h.replace(/^\d+\.\s*/, '')),
      worksheets: {
        1: readWorksheet(path.join(dir, 'exercices-1.md')),
        2: readWorksheet(path.join(dir, 'exercices-2.md')),
      },
    };
  }
  cache.set(key, content);
  return content;
};

// Une image du dossier figures/ d'un chapitre : seulement un nom simple, jamais un chemin
const FIGURE_NAME = /^[\w-]+\.(jpe?g|png|webp|svg)$/;

export const figurePath = (trackCode: string, code: string, name: string): string | null => {
  if (!FIGURE_NAME.test(name)) {
    return null;
  }
  const chapter = getTrack(trackCode)
    ?.subjects.flatMap((s) => s.chapters)
    .find((c) => c.code === code);
  if (!chapter?.dir) {
    return null;
  }
  const file = path.join(findChaptersDir(), trackCode, chapter.dir, 'figures', name);
  return fs.existsSync(file) ? file : null;
};

const lessons = new Map<string, string | null>();

// Le HTML de la fiche de cours, rendu une fois puis gardé en mémoire
export const getLessonHtml = (trackCode: string, code: string): string | null => {
  const key = `${trackCode}/${code}`;
  if (lessons.has(key)) {
    return lessons.get(key)!;
  }
  const chapter = getTrack(trackCode)
    ?.subjects.flatMap((s) => s.chapters)
    .find((c) => c.code === code);
  const html =
    chapter?.available && chapter.dir
      ? renderFiche(
          path.join(findChaptersDir(), trackCode, chapter.dir, 'cours.md'),
          (name) => `/api/tracks/${trackCode}/chapters/${code}/figures/${name}`,
        )
      : null;
  lessons.set(key, html);
  return html;
};

const forms = new Map<string, WorksheetForm | null>();

// La feuille N en formulaire, préparée une fois puis gardée en mémoire
export const getWorksheetForm = (
  trackCode: string,
  code: string,
  worksheet: 1 | 2,
): WorksheetForm | null => {
  const key = `${trackCode}/${code}/${worksheet}`;
  if (forms.has(key)) {
    return forms.get(key)!;
  }
  const chapter = getTrack(trackCode)
    ?.subjects.flatMap((s) => s.chapters)
    .find((c) => c.code === code);
  const file = chapter?.dir
    ? path.join(findChaptersDir(), trackCode, chapter.dir, `exercices-${worksheet}.md`)
    : null;
  const form =
    file && fs.existsSync(file)
      ? toForm(
          renderFiche(file, (name) => `/api/tracks/${trackCode}/chapters/${code}/figures/${name}`),
          code,
          worksheet,
        )
      : null;
  forms.set(key, form);
  return form;
};

const answerKeys = new Map<string, string | null>();

// Le corrigé d'une feuille : la partie « # Feuille N » de corrige.md
export const getAnswerKeyHtml = (trackCode: string, code: string, worksheet: number) => {
  const key = `${trackCode}/${code}/${worksheet}`;
  if (answerKeys.has(key)) {
    return answerKeys.get(key)!;
  }
  const chapter = getTrack(trackCode)
    ?.subjects.flatMap((s) => s.chapters)
    .find((c) => c.code === code);
  const file = chapter?.dir
    ? path.join(findChaptersDir(), trackCode, chapter.dir, 'corrige.md')
    : null;
  let html: string | null = null;
  if (file && fs.existsSync(file)) {
    const rendered = renderFiche(
      file,
      (name) => `/api/tracks/${trackCode}/chapters/${code}/figures/${name}`,
    );
    // chaque partie commence par son titre <h1>Feuille N</h1>
    const part = rendered
      .split(/(?=<h1[^>]*>)/)
      .find((p) => new RegExp(`^<h1[^>]*>\\s*Feuille ${worksheet}\\b`).test(p));
    html = part ? part.replace(/^<h1[^>]*>[\s\S]*?<\/h1>\s*/, '') : null;
  }
  answerKeys.set(key, html);
  return html;
};

const reminders = new Map<string, string | null>();

// Le rappel « À retenir » d'un chapitre, tiré de sa fiche de cours
export const getReminderHtml = (trackCode: string, code: string): string | null => {
  const key = `${trackCode}/${code}`;
  if (!reminders.has(key)) {
    const lesson = getLessonHtml(trackCode, code);
    reminders.set(key, lesson && reminderOf(lesson));
  }
  return reminders.get(key)!;
};

// Le titre d'un encadré de la fiche de cours, désigné par son rang (data-box)
export const getBoxLabel = (trackCode: string, code: string, box: number): string | null => {
  const html = getLessonHtml(trackCode, code);
  const match = html?.match(
    new RegExp(`data-box="${box}"><div class="box-title">([\\s\\S]*?)</div>`),
  );
  return match
    ? match[1]
        .replace(/<[^>]+>/g, '')
        .replace(/\s+/g, ' ')
        .trim()
    : null;
};

// Une partie « ## Exercice N » d'un Markdown (feuille, ou une feuille du corrigé)
const exerciseOf = (markdown: string, exercise: number) =>
  markdown
    .split(/^(?=## )/m)
    .find((part) => new RegExp(`^## Exercice ${exercise}\\b`).test(part))
    ?.trim() ?? null;

// Pour corriger une rédaction : l'énoncé de l'exercice et sa partie du corrigé,
// en Markdown, sans réponse attendue en marque ni explication
export const getExerciseForAi = (
  trackCode: string,
  code: string,
  worksheet: number,
  exercise: number,
) => {
  const chapter = getTrack(trackCode)
    ?.subjects.flatMap((s) => s.chapters)
    .find((c) => c.code === code);
  if (!chapter?.dir) {
    return null;
  }
  const dir = path.join(findChaptersDir(), trackCode, chapter.dir);
  const read = (name: string) =>
    fs.existsSync(path.join(dir, name)) ? fs.readFileSync(path.join(dir, name), 'utf8') : '';
  const statement = exerciseOf(
    read(`exercices-${worksheet}.md`).replace(/\[\.\.\.(?:[=~][^\]]*)?\]/g, '[...]'),
    exercise,
  );
  const keyPart = read('corrige.md')
    .split(/^(?=# )/m)
    .find((part) => new RegExp(`^# Feuille ${worksheet}\\b`).test(part));
  const answerKey = keyPart ? exerciseOf(keyPart, exercise) : null;
  return statement && answerKey ? { statement, answerKey } : null;
};
