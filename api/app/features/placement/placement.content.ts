import fs from 'node:fs';
import path from 'node:path';

import { parseHTML } from 'linkedom';

import { formOfFiles, keySheetOf, readAnswerKey } from '../tracks/chapters.service';
import { findChaptersDir, frontMatter, SUBJECTS } from '../tracks/tracks.service';
import type { SubjectCode } from '../tracks/tracks.service';
import type { Question } from '../tracks/worksheet';

// Le bilan d'entrée d'une matière (US-59), lu dans `<parcours>/<matière>/bilan.md` et son
// corrigé, par la chaîne qui lit une feuille : les réponses attendues restent donc côté
// serveur, comme pour toute feuille.

// Le bilan n'est pas un chapitre : son code ne peut pas en être un (^[A-Z]\d[\da-z]$),
// pour qu'aucune référence de question ne collisionne avec celle d'un chapitre.
const CODE = 'BILAN';

export interface PlacementExercise {
  number: number;
  // « Exercice 4 : Quand ça dépasse 10 »
  title: string;
  html: string;
  questions: Question[];
  // ce que l'exercice teste et le chapitre vers lequel il renvoie ; absent : il ne
  // remonte rien
  chapter?: string;
  tests?: string;
  budgetMs?: number | null;
}

export interface PlacementSheet {
  subject: SubjectCode;
  title: string;
  introHtml: string;
  exercises: PlacementExercise[];
}

const fileOf = (trackCode: string, subject: string) =>
  path.join(findChaptersDir(), trackCode, subject, 'bilan.md');

// Le HTML de la feuille, coupé en un morceau par exercice : ce qui précède le premier
// titre est l'introduction, et chaque titre ouvre un exercice.
const splitByExercise = (html: string) => {
  const { document } = parseHTML(
    `<!doctype html><html><body><div id="f">${html}</div></body></html>`,
  );
  const root = document.getElementById('f')!;
  const intro: string[] = [];
  const parts: { title: string; html: string[] }[] = [];
  for (const node of root.children) {
    if (node.tagName === 'H2') {
      parts.push({ title: node.textContent?.trim() ?? '', html: [] });
    } else if (parts.length === 0) {
      intro.push(node.outerHTML);
    } else {
      parts.at(-1)!.html.push(node.outerHTML);
    }
  }
  return { introHtml: intro.join('\n'), parts };
};

const cache = new Map<string, PlacementSheet | null>();

const read = (trackCode: string, subject: SubjectCode): PlacementSheet | null => {
  const file = fileOf(trackCode, subject);
  const keyFile = path.join(path.dirname(file), 'bilan-corrige.md');
  if (!fs.existsSync(file) || !fs.existsSync(keyFile)) {
    return null;
  }
  const { form } = formOfFiles(file, keyFile, CODE, 1, '');
  const key = keySheetOf(readAnswerKey(keyFile), 1);
  const { introHtml, parts } = splitByExercise(form.html);
  return {
    subject,
    title: frontMatter(fs.readFileSync(file, 'utf8')).titre || 'Faisons le point',
    introHtml,
    exercises: parts.map((part, i) => {
      const number = i + 1;
      const diagnostic = key?.exercises.find((e) => e.number === number)?.diagnostic;
      return {
        number,
        title: part.title,
        html: part.html.join('\n'),
        questions: form.questions.filter((q) => q.exercise === number),
        ...(diagnostic
          ? { chapter: diagnostic.chapter, tests: diagnostic.tests, budgetMs: diagnostic.budgetMs }
          : {}),
      };
    }),
  };
};

// Le bilan d'une matière, préparé une fois puis gardé en mémoire : le contenu ne change
// qu'entre deux déploiements.
export const getPlacementSheet = (trackCode: string, subject: SubjectCode) => {
  const cacheKey = `${trackCode}/${subject}`;
  if (!cache.has(cacheKey)) {
    cache.set(cacheKey, read(trackCode, subject));
  }
  return cache.get(cacheKey)!;
};

// Les matières du parcours qui ont un bilan, dans l'ordre des matières
export const subjectsWithPlacement = (trackCode: string): SubjectCode[] =>
  SUBJECTS.map((s) => s.code).filter((code) => getPlacementSheet(trackCode, code) !== null);
