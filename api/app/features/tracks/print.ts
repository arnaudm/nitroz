import fs from 'node:fs';
import path from 'node:path';

import { questionView } from '../study-sessions/study-sessions.dto';
import type { QuestionView } from '../study-sessions/study-sessions.dto';
import type { Question } from './worksheet';
import { correctedSheetOfFiles, formOfFiles } from './chapters.service';
import type { ExpectedAnswer } from './corrected-sheet';
import { renderFiche } from './render';
import { frontMatter, SUBJECTS } from './tracks.service';

// Une fiche telle que pnpm pdf l'imprime (US-49) : la page du site, sans connexion. Lue
// dans les fichiers d'un dossier de chapitre ; n'est servie que sur le poste qui génère
// les PDF (scripts/pdf/build.ts), jamais par l'API déployée.

export const PRINTED = ['cours', 'feuille-1', 'feuille-2', 'corrige-1', 'corrige-2'] as const;
export type Printed = (typeof PRINTED)[number];

export interface PrintFiche {
  code: string;
  subject: string;
  subjectName: string;
  // le titre du chapitre, celui de la fiche de cours, pour le corrigé aussi
  title: string;
  kind: 'cours' | 'feuille' | 'corrige';
  number: 1 | 2 | null;
  // « 15 min », une feuille seulement
  duration: string | null;
  calculator: boolean | null;
  html: string;
  questions: QuestionView[];
  // le corrigé seulement : la réponse attendue de chaque question
  expected: Record<string, ExpectedAnswer> | null;
  // au pied de chaque page : « Réf. M03-f1 », « Généré le 30/11/2026 »
  reference: string;
  generatedOn: string;
}

// Le nom du PDF de chaque fiche, à côté des sources
export const PDF_NAMES: Record<Printed, string> = {
  cours: '1-cours.pdf',
  'feuille-1': '2-exercices-1.pdf',
  'feuille-2': '3-exercices-2.pdf',
  'corrige-1': '8-corrige-1.pdf',
  'corrige-2': '9-corrige-2.pdf',
};

// Une question imprimée : une zone a le nombre de lignes déclaré dans sa marque
const printedQuestion = (q: Question): QuestionView => ({
  ...questionView(q),
  ...(q.declaredLines ? { lines: q.declaredLines } : {}),
});

const calculatorOf = (markdown: string) => {
  const value = frontMatter(markdown).calculatrice?.trim();
  return value === 'oui' ? true : value === 'non' ? false : null;
};

// Les fiches d'un dossier de chapitre qui s'impriment : le cours, chaque feuille, et le
// corrigé de chaque feuille qui en a un
export const printedOf = (dir: string): Printed[] =>
  PRINTED.filter((fiche) => {
    if (fiche === 'cours') {
      return fs.existsSync(path.join(dir, 'cours.md'));
    }
    const n = fiche.slice(-1);
    const sheet = path.join(dir, `exercices-${n}.md`);
    if (!fs.existsSync(sheet)) {
      return false;
    }
    const key = path.join(dir, 'corrige.md');
    return (
      fiche.startsWith('feuille') ||
      (fs.existsSync(key) &&
        new RegExp(`^# Feuille ${n}\\s*$`, 'm').test(fs.readFileSync(key, 'utf8')))
    );
  });

// dir : le dossier du chapitre (« maths/M03-racine-carree ») ; figures : l'adresse de son
// dossier figures/ ; today : la date imprimée au pied des pages
export const printFiche = (
  dir: string,
  fiche: Printed,
  figures: string,
  today: Date,
): PrintFiche | null => {
  const code = path.basename(dir).split('-')[0];
  const subject = path.basename(path.dirname(dir));
  const lesson = path.join(dir, 'cours.md');
  if (!fs.existsSync(lesson)) {
    return null;
  }
  const base = {
    code,
    subject,
    subjectName: SUBJECTS.find((s) => s.code === subject)?.name ?? subject,
    title: frontMatter(fs.readFileSync(lesson, 'utf8')).titre ?? code,
    generatedOn: today.toLocaleDateString('fr-FR', { timeZone: 'Europe/Paris' }),
  };
  if (fiche === 'cours') {
    return {
      ...base,
      kind: 'cours',
      number: null,
      duration: null,
      calculator: null,
      html: renderFiche(lesson, (name) => `${figures}${name}`),
      questions: [],
      expected: null,
      reference: `${code}-cours`,
    };
  }
  const number = Number(fiche.slice(-1)) as 1 | 2;
  const file = path.join(dir, `exercices-${number}.md`);
  const keyFile = path.join(dir, 'corrige.md');
  if (!fs.existsSync(file)) {
    return null;
  }
  const markdown = fs.readFileSync(file, 'utf8');
  const sheet = {
    number,
    duration: frontMatter(markdown).duree?.trim() || null,
    calculator: calculatorOf(markdown),
  };
  if (fiche.startsWith('feuille')) {
    // la feuille vierge : aucune réponse attendue, la feuille n'en porte pas
    const { form } = formOfFiles(file, keyFile, code, number, figures);
    return {
      ...base,
      ...sheet,
      kind: 'feuille',
      html: form.html,
      questions: form.questions.map(printedQuestion),
      expected: null,
      reference: `${code}-f${number}`,
    };
  }
  // le corrigé : la feuille corrigée de l'adulte (US-48)
  const corrected = correctedSheetOfFiles(file, keyFile, code, number, figures, {
    forStudent: false,
  });
  return (
    corrected && {
      ...base,
      ...sheet,
      kind: 'corrige',
      html: corrected.html,
      questions: corrected.form.questions.map(printedQuestion),
      expected: corrected.expected,
      reference: `${code}-f${number}-corrige`,
    }
  );
};
