import fs from 'node:fs';

import type { Defect } from './checks';

// a-reprendre.tsv : les défauts connus des fiches d'un parcours, que le chantier de
// contenu corrige. Un défaut listé ne bloque pas ; la liste ne peut que se vider.

// une ligne laissée par un script de migration, que content retire une fois vue
export const TO_CHECK = 'à vérifier';

export interface ToReviewLine {
  check: string;
  ref: string;
  detail: string;
  // sa ligne dans a-reprendre.tsv
  line: number;
}

const flat = (s: string) => s.replace(/[\t\r\n]+/g, ' ').trim();

const keyOf = (d: { check: number | string; ref: string; detail: string }) =>
  `${d.check}\t${d.ref}\t${flat(d.detail)}`;

export const readToReview = (file: string): ToReviewLine[] => {
  if (!fs.existsSync(file)) {
    return [];
  }
  return fs
    .readFileSync(file, 'utf8')
    .split('\n')
    .map((raw, i) => ({ raw, line: i + 1 }))
    .slice(1)
    .filter(({ raw }) => raw.trim())
    .map(({ raw, line }) => {
      const [check = '', ref = '', ...detail] = raw.split('\t');
      return { check: check.trim(), ref: ref.trim(), detail: detail.join(' ').trim(), line };
    });
};

export const fixedMessage = (line: ToReviewLine) =>
  `${line.ref} : corrigé, retire la ligne de a-reprendre.tsv.`;

export const unknownMessage = (line: ToReviewLine) =>
  `${line.ref} : cet identifiant n'existe plus, retire la ligne « à vérifier » de a-reprendre.tsv.`;

export interface Comparison {
  // les défauts que la liste ne connaît pas : ils font échouer le test
  unlisted: Defect[];
  // les lignes qui ne correspondent plus à un défaut : « corrigé, retire la ligne »
  fixed: ToReviewLine[];
  // les lignes « à vérifier » dont l'identifiant n'existe plus
  unknown: ToReviewLine[];
}

export const compare = (
  defects: Defect[],
  listed: ToReviewLine[],
  refs: Set<string>,
): Comparison => {
  const found = new Set(defects.map(keyOf));
  const known = new Set(listed.filter((l) => l.check !== TO_CHECK).map(keyOf));
  return {
    unlisted: defects.filter((d) => !known.has(keyOf(d))),
    fixed: listed.filter((l) => l.check !== TO_CHECK && !found.has(keyOf(l))),
    unknown: listed.filter((l) => l.check === TO_CHECK && !refs.has(l.ref)),
  };
};
