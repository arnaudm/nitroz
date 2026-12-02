import { asMath } from '../app/features/study-sessions/math';
import { asFraction, asNumber } from '../app/features/study-sessions/grading';
import { UNITS } from '../app/features/study-sessions/units';

// Ce que les vérifications des fiches (declared-checks.ts) partagent : le défaut, et les
// lectures de la fiche et du corrigé qui ne dépendent pas du format des questions.

export interface Defect {
  // le numéro de la vérification dans US-52
  check: number;
  // une question (H01-f1-ex3-f) ou un exercice (H01-f1-ex3)
  ref: string;
  file: string;
  line: number;
  // ce qui ne va pas ; avec check et ref, il identifie le défaut dans a-reprendre.tsv
  detail: string;
}

const exerciseRef = (sheet: { worksheet: number; chapter: { code: string } }, exercise: number) =>
  `${sheet.chapter.code}-f${sheet.worksheet}-ex${exercise}`;

const quote = (s: string, max = 60) => {
  const flat = s.replace(/\s+/g, ' ').trim();
  return `« ${flat.length > max ? `${flat.slice(0, max - 1)}…` : flat} »`;
};

const cellsOf = (line: string) =>
  line
    .trim()
    .replace(/^\|/, '')
    .replace(/(?<!\\)\|$/, '')
    .split(/(?<!\\)\|/);

// La première ligne du corps d'une fiche, après l'en-tête
export const bodyStart = (lines: string[]) => {
  if (lines[0] !== '---') {
    return 0;
  }
  const end = lines.indexOf('---', 1);
  return end < 0 ? 0 : end + 1;
};

// « 8 à 10 lignes », « 6-8 lignes », « 3 lignes » : le plus grand nombre demandé
export const LENGTH = /(\d+)(?:\s*(?:à|-|–|ou)\s*(\d+))?\s+lignes\b/g;

// Une ligne qui n'est pas du texte courant : liste, tableau, encadré, titre, figure…
const NOT_PROSE = /^(\s|[-*+]\s|\d+[.)]\s|[a-z]\)\s|\||>|#|:::|<|\$\$|\[|!\[)/;
const LIST_ITEM = /^(\s*[-*+]\s|\s*\d+[.)]\s)/;
// la ligne d'un bloc du corrigé, qui suit sa réponse modèle
const KEY_LINE = /^(Attendu|Accepté|À revoir)\b/;

// 6. Deux paragraphes d'un modèle de rédaction sans ligne vide entre eux
export const mergedParagraphs = (chapter: {
  keyFile: string | null;
  keyLines: string[];
  source: { code: string };
}): Defect[] => {
  if (!chapter.keyFile) {
    return [];
  }
  const lines = chapter.keyLines;
  const defects: Defect[] = [];
  let worksheet = 0;
  let exercise = 0;
  let boxes = 0;
  let inList = false;
  for (let i = bodyStart(lines); i < lines.length; i++) {
    const line = lines[i];
    const sheet = /^# Feuille (\d+)/.exec(line);
    if (sheet) {
      worksheet = Number(sheet[1]);
      exercise = 0;
      continue;
    }
    const heading = /^## (?:Exercice (\d+))?/.exec(line);
    if (heading) {
      exercise = heading[1] ? Number(heading[1]) : exercise + 1;
      continue;
    }
    if (/^:::+\s*\S/.test(line)) {
      boxes++;
    } else if (/^:::+\s*$/.test(line)) {
      boxes = Math.max(0, boxes - 1);
    }
    if (!line.trim()) {
      inList = false;
      continue;
    }
    if (LIST_ITEM.test(line)) {
      inList = true;
    }
    const next = lines[i + 1] ?? '';
    if (
      boxes === 0 &&
      !inList &&
      !NOT_PROSE.test(line) &&
      next.trim() &&
      !NOT_PROSE.test(next) &&
      !KEY_LINE.test(next) &&
      /\.[*_»"”)\s]*$/.test(line) &&
      !line.endsWith('\\')
    ) {
      defects.push({
        check: 6,
        ref: `${chapter.source.code}-f${worksheet}-ex${exercise}`,
        file: chapter.keyFile,
        line: i + 2,
        detail: `paragraphes du modèle sans ligne vide avant ${quote(next, 40)}`,
      });
    }
  }
  return defects;
};

// La nature d'une forme acceptée, comme la règle la compare
type ExpectedForm = 'value' | 'fraction' | 'expression' | 'words';
const expectedFormOf = (expected: string): ExpectedForm =>
  asMath(expected) !== null
    ? 'expression'
    : asNumber(expected) !== null
      ? 'value'
      : asFraction(expected) !== null
        ? 'fraction'
        : 'words';

export type Shape = 'letter' | 'value' | 'fraction' | 'expression' | 'words';
export const SHAPE_NAMES: Record<Shape, string> = {
  letter: 'une lettre',
  value: 'un nombre',
  fraction: 'une fraction',
  expression: 'une expression',
  words: 'des mots',
};

export const shapeOfExpected = (expected: string): Shape =>
  /^[A-Za-z]$/.test(expected.trim()) ? 'letter' : expectedFormOf(expected);

const withoutUnit = (answer: string) => {
  const unit = UNITS.find((u) => answer.endsWith(` ${u}`) || answer.endsWith(`\u00a0${u}`));
  return unit ? answer.slice(0, -unit.length).trim() : answer;
};

// La forme de la réponse d'un exemple : « **E** », « 17 », « 12 cm », « $\dfrac{5}{7}$ » ;
// d'un calcul (« $20 \times 4 = 80$ bpm »), son résultat
const shapeOfExample = (answer: string): Shape => {
  if (/^[A-Za-z]$/.test(answer)) {
    return 'letter';
  }
  const result = answer.split('=').at(-1)!;
  if (answer.includes('$')) {
    const latex = withoutUnit(
      result
        .split(/\s[:;(]|,\s/)[0]
        .replace(/\$/g, '')
        .replace(/\{,\}/g, ',')
        .replace(/\\,/g, ' ')
        .replace(/\\d?frac\{([^{}]+)\}\{([^{}]+)\}/g, '$1/$2')
        .trim(),
    );
    const shape = expectedFormOf(latex);
    return shape === 'words' && result === answer ? 'expression' : shape;
  }
  return expectedFormOf(withoutUnit(result.trim()));
};

// Une suite de réponses (« Q, R, P ») a la forme de chacune
export const fitsShape = (answer: string, shape: Shape) =>
  answer.split(/\s*;\s*|,\s+/).every((part) => {
    const given = shapeOfExample(part.trim());
    return shape === 'expression' ? given !== 'words' : given === shape;
  });

// La réponse de l'exemple d'un exercice : [exemple=E], sinon ce qui suit → , sinon son
// dernier passage en gras
export const exampleAnswer = (line: string) => {
  const filled = /\[exemple=([^\]]*)\]/.exec(line);
  if (filled) {
    return filled[1].trim();
  }
  const rest = /\bExemple\b[^:]*:\**\s*(.*)$/.exec(line)?.[1];
  if (rest === undefined) {
    return null;
  }
  let answer: string | undefined;
  if (rest.includes('→')) {
    answer = rest.slice(rest.lastIndexOf('→') + 1);
  } else {
    answer = [...rest.matchAll(/\*\*(.+?)\*\*/g)].at(-1)?.[1];
  }
  if (answer === undefined) {
    return null;
  }
  return answer
    .replace(/\*/g, '')
    .replace(/^[\s«“"]+|[\s»”".;,]+$/g, '')
    .trim();
};

// Une consigne qui dit qu'il y a plusieurs réponses à cocher
export const SEVERAL =
  /plusieurs|toutes|tous les|les bonnes|les deux|les trois|les quatre|chaque bonne|(?:deux|trois|quatre) (?:réponses|cases|bonnes)/i;

// 10. Un tableau dont la première cellule d'en-tête est vide
export const emptyHeaders = (sheet: {
  lines: string[];
  file: string;
  worksheet: number;
  chapter: { code: string };
}): Defect[] => {
  const defects: Defect[] = [];
  let exercise = 0;
  for (let i = bodyStart(sheet.lines); i < sheet.lines.length; i++) {
    const line = sheet.lines[i];
    if (line.startsWith('## ')) {
      exercise++;
      continue;
    }
    const isHeader =
      line.trim().startsWith('|') &&
      /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/.test(sheet.lines[i + 1] ?? '');
    if (isHeader && !cellsOf(line)[0]?.trim()) {
      defects.push({
        check: 10,
        ref: exerciseRef(sheet, exercise),
        file: sheet.file,
        line: i + 1,
        detail: `première cellule d’en-tête vide (${line.trim()})`,
      });
    }
  }
  return defects;
};
