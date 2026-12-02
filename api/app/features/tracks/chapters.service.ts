import fs from 'node:fs';
import path from 'node:path';

import { parseHTML } from 'linkedom';

import { entriesOf, parseAnswerKey } from './answer-key';
import type { AnswerKeyDoc, KeySheet } from './answer-key';
import { toDeclaredForm } from './declared-form';
import type { DeclaredForm } from './declared-form';
import { reminderOf } from './reminder';
import { QUESTION_ID, renderFiche, renderInline } from './render';
import { exerciseOf } from './worksheet';
import type { Question, WorksheetForm } from './worksheet';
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

const chapterDir = (trackCode: string, code: string) => {
  const chapter = getTrack(trackCode)
    ?.subjects.flatMap((s) => s.chapters)
    .find((c) => c.code === code);
  return chapter?.dir ? path.join(findChaptersDir(), trackCode, chapter.dir) : null;
};

const forms = new Map<string, WorksheetForm | null>();

// La feuille N en formulaire, préparée une fois puis gardée en mémoire : la fiche seule,
// les réponses lues dans le corrigé, qui ne quittent jamais le serveur
export const getWorksheetForm = (
  trackCode: string,
  code: string,
  worksheet: 1 | 2,
): WorksheetForm | null => {
  const key = `${trackCode}/${code}/${worksheet}`;
  if (forms.has(key)) {
    return forms.get(key)!;
  }
  const dir = chapterDir(trackCode, code);
  const file = dir ? path.join(dir, `exercices-${worksheet}.md`) : null;
  const form =
    dir && file && fs.existsSync(file)
      ? formOfFiles(
          file,
          path.join(dir, 'corrige.md'),
          code,
          worksheet,
          `/api/tracks/${trackCode}/chapters/${code}/figures/`,
        ).form
      : null;
  forms.set(key, form);
  return form;
};

const answerKeys = new Map<string, string | null>();

// Le corrigé d'une feuille, tel qu'il s'affiche ; forStudent : sans « Pour le parent »,
// qui ne part jamais vers le navigateur de l'élève
export const getAnswerKeyHtml = (
  trackCode: string,
  code: string,
  worksheet: number,
  { forStudent }: { forStudent: boolean },
) => {
  const key = `${trackCode}/${code}/${worksheet}/${forStudent ? 'student' : 'adult'}`;
  if (answerKeys.has(key)) {
    return answerKeys.get(key)!;
  }
  const dir = chapterDir(trackCode, code);
  const html = dir
    ? answerKeyHtmlOf(
        path.join(dir, 'corrige.md'),
        path.join(dir, `exercices-${worksheet}.md`),
        worksheet,
        (name) => `/api/tracks/${trackCode}/chapters/${code}/figures/${name}`,
        { forStudent },
      )
    : null;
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

// Une partie « ## Exercice N » d'un Markdown (une feuille)
const exercisePart = (markdown: string, exercise: number) =>
  markdown
    .split(/^(?=## )/m)
    .find((part) => new RegExp(`^## Exercice ${exercise}\\b`).test(part))
    ?.trim() ?? null;

const calculatorOf = (markdown: string) => {
  const value = frontMatter(markdown).calculatrice?.trim();
  return value === 'oui' ? true : value === 'non' ? false : null;
};

// Le corrigé d'un chapitre, lu dans son fichier
export const readAnswerKey = (keyFile: string): AnswerKeyDoc | null =>
  fs.existsSync(keyFile) ? parseAnswerKey(fs.readFileSync(keyFile, 'utf8')) : null;

export const keySheetOf = (doc: AnswerKeyDoc | null, worksheet: number): KeySheet | null =>
  doc?.sheets.find((s) => s.number === worksheet) ?? null;

// Une feuille en formulaire : la fiche seule, les réponses lues dans l'entrée du corrigé
// de chaque question (docs/03-specs/format-exercices.md, format-corrige.md) ; figures :
// l'adresse du dossier figures/
export const formOfFiles = (
  file: string,
  keyFile: string,
  code: string,
  worksheet: 1 | 2,
  figures: string,
): DeclaredForm => {
  const declared = toDeclaredForm(
    renderFiche(file, (name) => `${figures}${name}`),
    code,
    worksheet,
    keySheetOf(readAnswerKey(keyFile), worksheet),
  );
  declared.form.calculator = calculatorOf(fs.readFileSync(file, 'utf8'));
  return declared;
};

// Le corrigé d'une feuille, tel qu'il s'affiche : sans ses blocs de correction, chaque
// explication sous le titre de son exercice lu dans la feuille ; forStudent : sans « Pour
// le parent », qui ne part jamais vers le navigateur de l'élève
export const answerKeyHtmlOf = (
  keyFile: string,
  file: string,
  worksheet: number,
  imageUrl: (name: string) => string,
  { forStudent = false }: { forStudent?: boolean } = {},
) => {
  if (!fs.existsSync(keyFile)) {
    return null;
  }
  const part = renderFiche(keyFile, imageUrl)
    .split(/(?=<h1[^>]*>)/)
    .find((p) => new RegExp(`^<h1[^>]*>\\s*Feuille ${worksheet}\\b`).test(p));
  if (!part) {
    return null;
  }
  const titles = new Map(
    [...fs.readFileSync(file, 'utf8').matchAll(/^## (Exercice (\d+)\b.*)$/gm)].map(
      ([, heading, n]) => [n, heading.trim()],
    ),
  );
  const { document } = parseHTML(
    `<!doctype html><html><body><div id="k">${part.replace(/^<h1[^>]*>[\s\S]*?<\/h1>\s*/, '')}</div></body></html>`,
  );
  const root = document.getElementById('k')!;
  for (const h2 of root.querySelectorAll('h2')) {
    const n = /^Exercice (\d+)$/.exec(h2.textContent?.trim() ?? '')?.[1];
    const title = n && titles.get(n);
    if (title) {
      h2.innerHTML = renderInline(title);
    }
  }
  if (forStudent) {
    root.querySelectorAll('.pour-le-parent').forEach((box) => box.remove());
  }
  return root.innerHTML;
};

// Une feuille telle que l'IA la lit : chaque champ en [...], les options des choix avec
// ○ ou ☐, les zones nommées, l'exemple rempli, sans indice
export const statementForAi = (markdown: string) =>
  markdown
    .replace(/^---\n[\s\S]*?\n---\n/, '')
    .replace(/^::: indice(?: [^\n]*)?\n[\s\S]*?\n:::$/gm, '')
    .replace(
      new RegExp(
        `\\[(?:nombre|fraction|expression|texte|liste) ${QUESTION_ID}(?: (?:court|moyen|long))?(?: formule)?\\]`,
        'g',
      ),
      '[...]',
    )
    .replace(new RegExp(`\\[(?:choix|choix-multiple) ${QUESTION_ID}\\] ?`, 'g'), '')
    .replace(
      new RegExp(`\\[calcul ${QUESTION_ID} \\d+ lignes?(?: formule)?\\]`, 'g'),
      '[zone de calcul]',
    )
    .replace(
      new RegExp(`\\[rédaction ${QUESTION_ID} \\d+ lignes?(?: formule)?\\]`, 'g'),
      '[zone de rédaction]',
    )
    .replace(/\[exemple=([^\]]*)\]/g, '$1');

// Pour corriger une zone, et seulement elle : l'énoncé de son exercice,
// son entrée (sa cible, ses critères), l'explication de son exercice, les erreurs fréquentes
// de la feuille, la calculatrice pour une zone de calcul. Jamais les entrées des autres
// questions, ni « Pour le parent ».
export const zoneForAi = (
  ficheMarkdown: string,
  key: KeySheet,
  question: Question,
): { statement: string; answerKey: string } | null => {
  const exercise = exerciseOf(question);
  const statement = exercisePart(statementForAi(ficheMarkdown), exercise);
  const part = key.exercises.find((e) => e.number === exercise);
  const entry = entriesOf(key).get(question.ref.replace(/^.*-f\d-/, ''));
  if (!statement || !part || !entry) {
    return null;
  }
  const calculator = calculatorOf(ficheMarkdown);
  const answerKey = [
    [
      'Critères de cette zone :',
      ...(entry.target === undefined ? [] : [`Cible : $${entry.target}$`]),
      ...entry.criteria.map((c) => `${c.kind} : ${c.text}`),
    ].join('\n'),
    ...(part.explanation ? [`Explication de l'exercice :\n${part.explanation}`] : []),
    ...key.frequentErrors.map((box) => `Erreurs fréquentes à surveiller :\n${box.markdown}`),
    ...(question.kind === 'calc' && calculator !== null
      ? [calculator ? 'Calculatrice autorisée.' : 'Sans calculatrice.']
      : []),
  ].join('\n\n');
  return { statement, answerKey };
};

// Ce que l'IA reçoit pour corriger une zone d'une feuille d'un chapitre
export const getZoneForAi = (
  trackCode: string,
  code: string,
  worksheet: number,
  question: Question,
) => {
  const dir = chapterDir(trackCode, code);
  if (!dir) {
    return null;
  }
  const fiche = path.join(dir, `exercices-${worksheet}.md`);
  const key = keySheetOf(readAnswerKey(path.join(dir, 'corrige.md')), worksheet);
  return key && fs.existsSync(fiche)
    ? zoneForAi(fs.readFileSync(fiche, 'utf8'), key, question)
    : null;
};
