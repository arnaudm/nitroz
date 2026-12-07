import fs from 'node:fs';
import path from 'node:path';

import { parseHTML } from 'linkedom';

import { parseAnswerKey } from '../app/features/tracks/answer-key';
import type { AnswerKeyDoc, KeySheet } from '../app/features/tracks/answer-key';
import { keySheetOf } from '../app/features/tracks/chapters.service';
import { toDeclaredForm } from '../app/features/tracks/declared-form';
import type { DeclaredForm } from '../app/features/tracks/declared-form';
import { renderFiche } from '../app/features/tracks/render';
import type { Question } from '../app/features/tracks/worksheet';
import { bodyStart } from './checks';

// Un chapitre au format de US-52 lu comme le site le lit (toDeclaredForm), avec ce qu'il
// faut pour le vérifier : la ligne de chaque marque dans sa feuille, l'emplacement de
// chaque question dans le formulaire, le corrigé lu entrée par entrée.

export interface DeclaredQuestion {
  question: Question;
  // l'identifiant écrit dans la marque : ex1-a
  id: string;
  // la ligne de sa marque dans feuille-N.md (1 = première ligne du fichier)
  line: number;
  // le texte qui suit la marque sur sa ligne (jusqu'au bout de sa cellule dans un tableau)
  after: string;
  // une zone : le nombre de lignes écrit dans la marque
  height?: number;
  // l'emplacement de la question dans le formulaire (la première option d'un choix)
  slot: Element | null;
}

export interface DeclaredSheet {
  code: string;
  worksheet: 1 | 2;
  file: string;
  lines: string[];
  declared: DeclaredForm;
  questions: DeclaredQuestion[];
  // la ligne du titre de chaque exercice : headings[n] pour l'exercice n
  headings: number[];
  key: KeySheet | null;
}

export interface DeclaredChapter {
  code: string;
  dir: string;
  sheets: DeclaredSheet[];
  keyFile: string;
  keyLines: string[];
  key: AnswerKeyDoc | null;
}

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const loadSheet = (
  code: string,
  dir: string,
  worksheet: 1 | 2,
  key: AnswerKeyDoc | null,
  sheetFile = (w: 1 | 2) => `feuille-${w}.md`,
): DeclaredSheet | null => {
  const file = path.join(dir, sheetFile(worksheet));
  if (!fs.existsSync(file)) {
    return null;
  }
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  const keySheet = keySheetOf(key, worksheet);
  const declared = toDeclaredForm(
    renderFiche(file, (name) => `figures/${name}`),
    code,
    worksheet,
    keySheet,
  );
  const { document } = parseHTML(
    `<!doctype html><html><body><div id="f">${declared.form.html}</div></body></html>`,
  );
  const root = document.getElementById('f')!;
  const headings: number[] = [0];
  for (let i = bodyStart(lines); i < lines.length; i++) {
    if (lines[i].startsWith('## ')) {
      headings.push(i + 1);
    }
  }
  const questions = declared.form.questions.map((question): DeclaredQuestion => {
    const id = question.ref.replace(/^.*-f\d-/, '');
    const mark = new RegExp(
      `\\[${escapeRegExp(question.format ?? '')} ${id}(?: (\\d+) lignes?)?(?: [^\\]\\n]*)?\\]`,
    );
    const index = lines.findIndex((l) => mark.test(l));
    const m = index < 0 ? null : mark.exec(lines[index]);
    const rest = index < 0 ? '' : lines[index].slice(m!.index + m![0].length);
    return {
      question,
      id,
      line: index < 0 ? (headings[question.exercise ?? 0] ?? 1) : index + 1,
      after: lines[index]?.trim().startsWith('|') ? rest.split(/(?<!\\)\|/)[0] : rest,
      ...(m?.[1] ? { height: Number(m[1]) } : {}),
      slot: root.querySelector(`[data-q="${question.ref}"]`),
    };
  });
  return { code, worksheet, file, lines, declared, questions, headings, key: keySheet };
};

// Les noms des fichiers d'une fiche : ceux d'un chapitre par défaut, ceux du bilan quand
// c'en est un (US-59). Le reste de la chaîne de vérification est le même.
export interface SheetFiles {
  key: string;
  sheet: (worksheet: 1 | 2) => string;
  worksheets: readonly (1 | 2)[];
}

const CHAPTER_FILES: SheetFiles = {
  key: 'corrige.md',
  sheet: (w) => `feuille-${w}.md`,
  worksheets: [1, 2],
};

export const PLACEMENT_FILES: SheetFiles = {
  key: 'bilan-corrige.md',
  sheet: () => 'bilan.md',
  worksheets: [1],
};

export const loadDeclaredChapter = (
  code: string,
  dir: string,
  files: SheetFiles = CHAPTER_FILES,
): DeclaredChapter => {
  const keyFile = path.join(dir, files.key);
  const markdown = fs.existsSync(keyFile) ? fs.readFileSync(keyFile, 'utf8') : null;
  const key = markdown === null ? null : parseAnswerKey(markdown);
  return {
    code,
    dir,
    sheets: files.worksheets.flatMap((w) => loadSheet(code, dir, w, key, files.sheet) ?? []),
    keyFile,
    keyLines: markdown?.split('\n') ?? [],
    key,
  };
};
