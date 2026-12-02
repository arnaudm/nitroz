import path from 'node:path';

import type { AnswerValue } from '../app/models/Answer';
import {
  asFraction,
  asNumber,
  gradeAnswer,
  isPlainNumber,
  withoutAccent,
} from '../app/features/study-sessions/grading';
import { asMath, isNumeric, parseExpression } from '../app/features/study-sessions/math';
import { UNITS } from '../app/features/study-sessions/units';
import {
  CHOICE_FORMATS,
  FIELD_FORMATS,
  FORMATS,
  QUESTION_ID_PATTERN,
  ZONE_FORMATS,
  choicesOf,
  formsOf,
  itemsOf,
} from '../app/features/tracks/answer-key';
import type { DeclaredFormat, KeyEntry } from '../app/features/tracks/answer-key';
import { optionKey } from '../app/features/tracks/declared-form';
import { latexToText, text } from '../app/features/tracks/worksheet';
import type { Question } from '../app/features/tracks/worksheet';
import {
  LENGTH,
  SEVERAL,
  SHAPE_NAMES,
  emptyHeaders,
  exampleAnswer,
  fitsShape,
  mergedParagraphs,
  shapeOfExpected,
} from './checks';
import type { Defect } from './checks';
import type { DeclaredChapter, DeclaredQuestion, DeclaredSheet } from './declared-sheet';
import { bodyStart } from './checks';

// Le test des fiches au format de US-52 : les vérifications 1 à 17 de
// docs/03-specs/format-corrige.md, chacune avec son fichier, son identifiant et sa ligne.
// Une erreur fait toujours échouer le test ; un défaut, sauf s'il est dans a-reprendre.tsv.

export interface Problem extends Defect {
  error: boolean;
}

const ERRORS = new Set([9, 11, 12, 13, 14, 15, 17]);

const problem = (check: number, ref: string, file: string, line: number, detail: string) => ({
  check,
  ref,
  file,
  line,
  detail,
  error: ERRORS.has(check),
});

const quote = (s: string, max = 60) => {
  const flat = s.replace(/\s+/g, ' ').trim();
  return `« ${flat.length > max ? `${flat.slice(0, max - 1)}…` : flat} »`;
};

const sheetRef = (sheet: DeclaredSheet) => `${sheet.code}-f${sheet.worksheet}`;
const idRef = (sheet: DeclaredSheet, id: string) => `${sheetRef(sheet)}-${id}`;
const exerciseRef = (sheet: DeclaredSheet, n: number) => `${sheetRef(sheet)}-ex${n}`;

const isField = (format: DeclaredFormat | undefined) =>
  (FIELD_FORMATS as readonly string[]).includes(format ?? '');
const isZone = (format: DeclaredFormat | undefined) =>
  (ZONE_FORMATS as readonly string[]).includes(format ?? '');
const isChoice = (format: DeclaredFormat | undefined) =>
  (CHOICE_FORMATS as readonly string[]).includes(format ?? '');

// Les lignes d'un exercice de la feuille, de son titre (exclu) au titre suivant
const exerciseLines = (sheet: DeclaredSheet, n: number) =>
  sheet.lines.slice(sheet.headings[n] ?? 0, (sheet.headings[n + 1] ?? sheet.lines.length + 1) - 1);

const entryOf = (q: DeclaredQuestion) => q.question.entry;

// ——— La fiche (vérification 11) ———

const HEADER_KEYS = new Set(['titre', 'duree', 'calculatrice']);
const LAYOUT = /^(exemple=.*|figure .*|image .*|colonne|saut|plus simple)$/;
const ZONE_REST = /^(\d+) lignes?( formule)?$/;
const FIELD_REST = /^(court|moyen|long)( formule)?$/;
// les formats qui admettent « formule » : la barre des exposants et des indices
const FORMULA_FORMATS = new Set(['texte', 'liste', 'calcul', 'rédaction']);

// Ce qui suit l'identifiant d'une marque, faux pour son format et sa place ; null si juste
const markRestProblem = (format: DeclaredFormat, rest: string | undefined, inRow: boolean) => {
  if (isZone(format)) {
    return ZONE_REST.test(rest ?? '') ? null : 'zone sans « N lignes »';
  }
  if (isChoice(format)) {
    return rest === undefined ? null : "texte après l'identifiant";
  }
  if (inRow) {
    return rest === undefined || rest === 'formule'
      ? null
      : FIELD_REST.test(rest)
        ? 'taille dans une cellule de tableau : le champ prend la largeur de sa colonne'
        : "texte après l'identifiant";
  }
  if (!FIELD_REST.test(rest ?? '')) {
    return rest === undefined || rest === 'formule'
      ? 'champ sans taille : court, moyen ou long'
      : `taille inconnue ou mal placée : « ${rest} »`;
  }
  return null;
};

const syntax = (sheet: DeclaredSheet): Problem[] => {
  const out: Problem[] = [];
  const at = (line: number, detail: string, ref = sheetRef(sheet)) =>
    out.push(problem(11, ref, sheet.file, line, detail));
  const start = bodyStart(sheet.lines);
  for (let i = 1; i < start - 1; i++) {
    const m = /^([\w-]+):\s*(.*)$/.exec(sheet.lines[i]);
    if (!m || !HEADER_KEYS.has(m[1])) {
      at(i + 1, `clé d'en-tête inconnue ${quote(sheet.lines[i], 30)}`);
    } else if (m[1] === 'calculatrice' && !['oui', 'non'].includes(m[2].trim())) {
      at(i + 1, `calculatrice: ${m[2].trim()} : « oui » ou « non »`);
    }
  }
  let expected = 1;
  let box: 'choix' | 'choix-multiple' | null = null;
  for (let i = start; i < sheet.lines.length; i++) {
    const line = sheet.lines[i];
    const number = i + 1;
    const isRow = line.trim().startsWith('|');
    if (line.startsWith('## ')) {
      const m = /^## Exercice (\d+)(?: ⭐)?(?: : .+)?$/.exec(line);
      if (!m) {
        at(number, `titre d'exercice mal écrit ${quote(line, 40)}`);
      } else if (Number(m[1]) !== expected) {
        at(number, `exercice ${m[1]} à la place de l'exercice ${expected}`);
      }
      expected++;
    }
    if (/^:::+\s*explication\b/.test(line)) {
      at(number, '::: explication appartient à la fiche de cours');
    }
    for (const c of line.matchAll(/[●☑]/g)) {
      at(number, `réponse dans la fiche (${c[0]}) : la bonne option se dit dans le corrigé`);
    }
    if (!line.trim() || isRow || line.startsWith('#') || /^\s*([-*+]|\d+[.)])\s/.test(line)) {
      box = null;
    }
    // les marques et les ○ / ☐ de la ligne, dans l'ordre
    const tokens = [...line.matchAll(/\[([^\]\n]*)\](?!\()(\{[^}\n]*\})?|[○☐□]/g)];
    for (const token of tokens) {
      if (token[0] === '○' || token[0] === '☐' || token[0] === '□') {
        const wanted = token[0] === '○' ? 'choix' : 'choix-multiple';
        if (box !== wanted) {
          at(
            number,
            box === null
              ? `${token[0]} sans marque de choix avant lui dans son bloc`
              : `${token[0]} dans un [${box}]`,
          );
        }
        continue;
      }
      const inner = token[1];
      if (LAYOUT.test(inner)) {
        continue;
      }
      if (inner.startsWith('...') || /^(cadre|lignes) \d/.test(inner)) {
        at(number, `marque de l'ancien format [${inner}] : la réponse va dans le corrigé`);
        continue;
      }
      const words = /^(\S+)(?: (\S+))?(?: (.+))?$/.exec(inner);
      const looksLikeMark =
        (FORMATS as readonly string[]).includes(words?.[1] ?? '') || /\bex\d+-/.test(inner);
      if (!words || !looksLikeMark) {
        continue;
      }
      const [, format, id, rest] = words;
      const ref = id && QUESTION_ID_PATTERN.test(id) ? idRef(sheet, id) : sheetRef(sheet);
      if (!(FORMATS as readonly string[]).includes(format)) {
        at(number, `format inconnu [${inner}]`, ref);
        box = null;
        continue;
      }
      if (!id || !QUESTION_ID_PATTERN.test(id)) {
        at(number, `identifiant mal écrit [${inner}] : ex<exercice>-<lettres>`, ref);
      }
      const zone = isZone(format as DeclaredFormat);
      const restProblem = markRestProblem(format as DeclaredFormat, rest, isRow);
      if (restProblem) {
        at(number, `${restProblem} [${inner}]`, ref);
      }
      if (/(^| )formule$/.test(rest ?? '') && !FORMULA_FORMATS.has(format)) {
        at(number, `formule sur un [${format}] : seulement texte, liste, calcul, rédaction`, ref);
      }
      if (token[2]) {
        at(number, `options ${token[2]} après une marque : elles vont dans le corrigé`, ref);
      }
      if (zone) {
        const lines = Number(ZONE_REST.exec(rest ?? '')?.[1] ?? 0);
        if (isRow && (format === 'calcul' || lines > 1)) {
          at(number, `zone de calcul ou de plusieurs lignes dans une cellule [${inner}]`, ref);
        } else if (!isRow && line.trim() !== token[0]) {
          at(number, `zone qui n'est pas seule sur sa ligne [${inner}]`, ref);
        }
      }
      box = isChoice(format as DeclaredFormat) ? (format as 'choix' | 'choix-multiple') : null;
    }
  }
  // ce que la lecture de la feuille a relevé : groupes, noms d'options, identifiants
  for (const p of sheet.declared.problems) {
    if (p.kind === 'options' || p.kind === 'names' || p.kind === 'duplicate') {
      const q = sheet.questions.find((x) => x.id === p.id);
      at(q?.line ?? 1, p.detail, p.id ? idRef(sheet, p.id) : sheetRef(sheet));
    }
  }
  return out;
};

// ——— Le lien entre la fiche et le corrigé (12, 13, 15) ———

const keyStructure = (chapter: DeclaredChapter): Problem[] => {
  const out: Problem[] = [];
  const key = chapter.key;
  if (!key) {
    return chapter.sheets.map((sheet) =>
      problem(15, sheetRef(sheet), chapter.keyFile, 1, 'pas de corrigé pour cette feuille'),
    );
  }
  for (const p of key.problems) {
    const ref = `${chapter.code}${p.sheet ? `-f${p.sheet}` : ''}${p.id ? `-${p.id}` : ''}`;
    out.push(problem(p.check, ref, chapter.keyFile, p.line, p.detail));
  }
  const numbers = key.sheets.map((s) => s.number);
  if (numbers.some((n, i) => i > 0 && n <= numbers[i - 1])) {
    out.push(problem(15, chapter.code, chapter.keyFile, 1, '# Feuille 1 puis # Feuille 2'));
  }
  for (const sheet of chapter.sheets) {
    if (!sheet.key) {
      out.push(
        problem(
          15,
          sheetRef(sheet),
          chapter.keyFile,
          1,
          `pas de partie « # Feuille ${sheet.worksheet} »`,
        ),
      );
      continue;
    }
    const count = sheet.headings.length - 1;
    const parts = sheet.key.exercises.map((e) => e.number);
    parts.forEach((n, i) => {
      if (n !== i + 1) {
        out.push(
          problem(
            15,
            exerciseRef(sheet, n),
            chapter.keyFile,
            sheet.key!.exercises[i].line,
            `« ## Exercice ${n} » à la place de « ## Exercice ${i + 1} »`,
          ),
        );
      }
    });
    for (let n = parts.length + 1; n <= count; n++) {
      out.push(
        problem(
          15,
          exerciseRef(sheet, n),
          chapter.keyFile,
          sheet.key.line,
          `pas de partie « ## Exercice ${n} »`,
        ),
      );
    }
    for (const extra of sheet.key.exercises.filter((e) => e.number > count)) {
      out.push(
        problem(
          15,
          exerciseRef(sheet, extra.number),
          chapter.keyFile,
          extra.line,
          `partie de trop : la feuille a ${count} exercices`,
        ),
      );
    }
    if (sheet.key.frequentErrors.length !== 1) {
      out.push(
        problem(
          15,
          sheetRef(sheet),
          chapter.keyFile,
          sheet.key.line,
          `${sheet.key.frequentErrors.length} encadrés ::: erreurs-frequentes : il en faut exactement un`,
        ),
      );
    }
  }
  return out;
};

const entryLinks = (chapter: DeclaredChapter, sheet: DeclaredSheet): Problem[] => {
  if (!sheet.key) {
    return [];
  }
  const out: Problem[] = [];
  const byId = new Map(sheet.questions.map((q) => [q.id, q]));
  const seen = new Set<string>();
  for (const entry of sheet.key.exercises.flatMap((e) => e.entries)) {
    const ref = idRef(sheet, entry.id);
    const q = byId.get(entry.id);
    if (seen.has(entry.id)) {
      out.push(problem(12, ref, chapter.keyFile, entry.line, `deux entrées pour ${entry.id}`));
    }
    seen.add(entry.id);
    if (!q) {
      out.push(
        problem(
          12,
          ref,
          chapter.keyFile,
          entry.line,
          `entrée sans question : pas de ${entry.id} dans la feuille`,
        ),
      );
    } else if (q.question.exercise !== entry.exercise) {
      out.push(
        problem(
          12,
          ref,
          chapter.keyFile,
          entry.line,
          `entrée dans la partie de l'exercice ${entry.exercise}, la question est dans l'exercice ${q.question.exercise}`,
        ),
      );
    }
  }
  for (const q of sheet.questions) {
    if (!seen.has(q.id)) {
      out.push(
        problem(12, idRef(sheet, q.id), sheet.file, q.line, `question sans entrée dans le corrigé`),
      );
    }
  }
  return out;
};

// un caractère en exposant ou en indice : ², ₂, ⁺…
export const SCRIPT_CHAR = /[\u2070-\u209f\u00b2\u00b3\u00b9]/;

const isDecimal = (f: string) => asNumber(f) !== null;
const isFraction = (f: string) => asFraction(f) !== null;

// 13. Une entrée qui ne correspond pas au format de sa question
const entryFormats = (chapter: DeclaredChapter, sheet: DeclaredSheet): Problem[] =>
  sheet.questions.flatMap((q) => {
    const entry = entryOf(q);
    const format = q.question.format;
    if (!entry || !format) {
      return [];
    }
    const wrong = (detail: string) => [
      problem(13, idRef(sheet, q.id), chapter.keyFile, entry.line, detail),
    ];
    if (entry.target !== undefined && format !== 'calcul') {
      return wrong(`cible pour un [${format}] : seule une zone de calcul en a une`);
    }
    if (entry.outOfScore && format !== 'rédaction') {
      return wrong(`« hors note » pour un [${format}] : seule une rédaction l'est`);
    }
    if (isZone(format)) {
      return entry.value === null ? [] : wrong(`réponse pour une zone [${format}]`);
    }
    if (entry.value === null || !entry.value.trim()) {
      return wrong(`pas de réponse pour un [${format}] : ${entry.id} = …`);
    }
    if (isChoice(format)) {
      const names = q.question.optionNames ?? [];
      const keys = names.map(optionKey);
      const chosen = choicesOf(entry, format);
      const unknown = chosen.filter((n) => !keys.includes(optionKey(n)));
      if (unknown.length) {
        return wrong(
          `${unknown.map((n) => quote(n, 40)).join(', ')} n'est pas une option (${names.join(', ')})`,
        );
      }
      return format === 'choix' && chosen.length !== 1
        ? wrong('un choix désigne une seule option')
        : [];
    }
    if (format === 'liste' || format === 'texte') {
      const scripted = (format === 'liste' ? itemsOf(entry).flat() : formsOf(entry)).find((f) =>
        SCRIPT_CHAR.test(f),
      );
      return scripted !== undefined && !q.question.formula
        ? wrong(
            `${quote(scripted, 30)} s'écrit avec un exposant ou un indice : la marque demande « formule »`,
          )
        : [];
    }
    const forms = formsOf(entry);
    if (format === 'nombre') {
      const bad = forms.find((f) => !isDecimal(f) && !isFraction(f));
      if (bad !== undefined) {
        return wrong(`${quote(bad, 30)} n'est pas un nombre`);
      }
      return isDecimal(forms[0])
        ? []
        : wrong(`la première forme d'un [nombre] est un nombre décimal`);
    }
    if (format === 'fraction') {
      const bad = forms.find((f) => !isDecimal(f) && !isFraction(f));
      if (bad !== undefined) {
        return wrong(`${quote(bad, 30)} n'est pas une fraction`);
      }
      return isFraction(forms[0])
        ? []
        : wrong(`la première forme d'une [fraction] est une fraction`);
    }
    const bad = forms.find((f) => {
      const latex = asMath(f);
      return latex === null ? !isDecimal(f) : !parseExpression(latex);
    });
    return bad === undefined ? [] : wrong(`expression illisible ${quote(bad, 40)}`);
  });

// ——— Le corrigé (1, 3, 6, 9) ———

const APPLIES: Record<string, readonly DeclaredFormat[]> = {
  unité: ['nombre', 'fraction', 'expression', 'liste'],
  '±T': ['nombre'],
  'toute écriture': ['expression'],
  casse: ['texte', 'liste'],
  article: ['texte', 'liste'],
  accents: ['texte', 'liste'],
  presque: ['texte'],
  "dans l'ordre": ['liste'],
  'sans ordre': ['liste'],
};

// 9. Une option inconnue ou qui ne s'applique pas ; une liste sans ordre ; une tolérance
// sans figure ; une cible illisible, avec une lettre ou sans opération
const entryOptions = (chapter: DeclaredChapter, sheet: DeclaredSheet): Problem[] =>
  sheet.questions.flatMap((q) => {
    const entry = entryOf(q);
    const format = q.question.format;
    if (!entry || !format) {
      return [];
    }
    const at = (detail: string) =>
      problem(9, idRef(sheet, q.id), chapter.keyFile, entry.line, detail);
    const out = entry.options.unknown.map((o) => at(`option inconnue {${o}}`));
    for (const name of entry.options.written) {
      if (!APPLIES[name]?.includes(format)) {
        out.push(
          at(
            `{${name === '±T' ? `±${entry.options.tolerance}` : name}} ne s'applique pas à un [${format}]`,
          ),
        );
      }
    }
    if (format === 'liste') {
      const orders = entry.options.written.filter(
        (w) => w === "dans l'ordre" || w === 'sans ordre',
      );
      if (orders.length !== 1) {
        out.push(
          at(
            orders.length
              ? "{dans l'ordre} et {sans ordre} ensemble"
              : "liste sans {dans l'ordre} ni {sans ordre}",
          ),
        );
      }
    }
    if (
      entry.options.tolerance !== undefined &&
      !exerciseLines(sheet, q.question.exercise ?? 0).some((l) => /^\[(?:figure|image) /.test(l))
    ) {
      out.push(at('tolérance dans un exercice sans figure ni image'));
    }
    if (entry.target !== undefined) {
      const parsed = parseExpression(entry.target);
      if (!parsed) {
        out.push(at(`cible ${quote(entry.target, 40)} illisible`));
      } else if (!isNumeric(parsed)) {
        out.push(at(`cible ${quote(entry.target, 40)} avec une lettre`));
      } else if (isPlainNumber(parsed)) {
        out.push(at(`cible ${quote(entry.target, 40)} sans opération`));
      }
    }
    return out;
  });

// Une question qui n'accepterait que la forme « by » : la règle accepte-t-elle « form » ?
const acceptedBy = (q: Question, entry: KeyEntry, by: string, form: string) => {
  const number = asNumber(by) !== null || asFraction(by) !== null;
  const single: Question = {
    ...q,
    kind: 'text',
    format: q.format === 'liste' ? (number ? 'nombre' : 'texte') : q.format,
    expected: [by],
    listItems: undefined,
    entry: { ...entry, value: by },
  };
  return gradeAnswer(single, form as AnswerValue) === true;
};

const bareLetters = (s: string) => withoutAccent(s.toLowerCase());

// 1. Une forme que les règles de son entrée acceptent déjà par une autre, ou qui ne
// diffère d'une autre que par les accents
const duplicateForms = (chapter: DeclaredChapter, sheet: DeclaredSheet): Problem[] =>
  sheet.questions.flatMap((q) => {
    const entry = entryOf(q);
    const format = q.question.format;
    if (
      !entry ||
      !format ||
      entry.value === null ||
      !['nombre', 'fraction', 'texte', 'liste'].includes(format)
    ) {
      return [];
    }
    const groups = format === 'liste' ? itemsOf(entry) : [formsOf(entry)];
    const accepts = (by: string, form: string) =>
      acceptedBy(q.question, entry, by, form) ||
      (bareLetters(by) === bareLetters(form) && by !== form && asNumber(by) === null);
    return groups.flatMap((forms) => {
      return forms.flatMap((form, i) => {
        const by = forms.find(
          (other, j) => j !== i && accepts(other, form) && !(j > i && accepts(form, other)),
        );
        return by === undefined
          ? []
          : [
              problem(
                1,
                idRef(sheet, q.id),
                chapter.keyFile,
                entry.line,
                `${quote(form)} déjà acceptée par ${quote(by)}`,
              ),
            ];
      });
    });
  });

// 3. Une zone corrigée sans « Attendu » ; une zone de calcul sans « À revoir »
const missingCriteria = (chapter: DeclaredChapter, sheet: DeclaredSheet): Problem[] =>
  sheet.questions.flatMap((q) => {
    const entry = entryOf(q);
    if (!entry || !isZone(q.question.format) || entry.outOfScore) {
      return [];
    }
    const kinds = new Set(entry.criteria.map((c) => c.kind));
    const at = (detail: string) =>
      problem(3, idRef(sheet, q.id), chapter.keyFile, entry.line, detail);
    return [
      ...(kinds.has('Attendu') ? [] : [at('zone sans « Attendu »')]),
      ...(q.question.format === 'calcul' && !kinds.has('À revoir')
        ? [at('zone de calcul sans « À revoir »')]
        : []),
    ];
  });

// ——— La fiche (2, 4, 5, 7, 8, 10) ———

// 2. Une zone qui ne suit pas une phrase qui la nomme
const unnamedZones = (sheet: DeclaredSheet): Problem[] =>
  sheet.questions.flatMap(({ question, line, slot, id }) => {
    if (!isZone(question.format) || question.rowCorrection || !slot) {
      return [];
    }
    const prev = slot.previousElementSibling;
    let what: string | null = null;
    if (!prev) {
      what = 'zone sans libellé (début de bloc ou de colonne)';
    } else if (prev.tagName === 'TABLE') {
      what = 'zone sous un tableau';
    } else if (prev.matches('.figure.image')) {
      what = 'zone sous une image';
    } else if (prev.matches('.figure')) {
      what = 'zone sous une figure';
    } else if (prev.matches('.colonnes')) {
      what = 'zone sous un bloc de colonnes';
    } else if (prev.tagName === 'BLOCKQUOTE') {
      what = 'zone sous une citation';
    } else if (prev.hasAttribute('data-q')) {
      what = 'zone sous une autre zone';
    } else if (!text(prev)) {
      what = 'zone sans libellé';
    }
    return what ? [problem(2, idRef(sheet, id), sheet.file, line, what)] : [];
  });

// 4. Deux questions d'un exercice au même libellé ; la correction d'une ligne de tableau
// porte le libellé de son choix, et ne compte pas
const sameLabels = (sheet: DeclaredSheet): Problem[] => {
  const first = new Map<string, string>();
  return sheet.questions.flatMap(({ question, line, id }) => {
    if (question.rowCorrection) {
      return [];
    }
    const key = `${question.exercise}\n${question.label}`;
    const other = first.get(key);
    if (other === undefined) {
      first.set(key, id);
      return [];
    }
    return [problem(4, idRef(sheet, id), sheet.file, line, `même libellé que ${other}`)];
  });
};

// 5. Une longueur demandée plus grande que sa zone de rédaction
const tooLong = (sheet: DeclaredSheet): Problem[] =>
  sheet.questions.flatMap((q) => {
    if (q.question.format !== 'rédaction' || q.height === undefined) {
      return [];
    }
    let asked: number | null = null;
    for (let i = (sheet.headings[q.question.exercise ?? 0] ?? 1) - 1; i < q.line - 1; i++) {
      // la marque d'une zone dit aussi « N lignes » : ce n'est pas une longueur demandée
      for (const m of sheet.lines[i].replace(/\[[^\]\n]*\]/g, '').matchAll(LENGTH)) {
        asked = Math.max(Number(m[1]), Number(m[2] ?? 0));
      }
    }
    return asked !== null && asked > q.height
      ? [
          problem(
            5,
            idRef(sheet, q.id),
            sheet.file,
            q.line,
            `${asked} lignes demandées pour une zone de ${q.height} lignes`,
          ),
        ]
      : [];
  });

// 7. Un exemple qui n'a pas la forme des réponses de son exercice, lues dans le corrigé
const exampleShapes = (sheet: DeclaredSheet): Problem[] => {
  const out: Problem[] = [];
  for (let n = 1; n < sheet.headings.length; n++) {
    const fields = sheet.questions.filter((q) => q.question.exercise === n);
    if (fields.some((q) => !isField(q.question.format))) {
      continue;
    }
    const shapes = new Set(fields.flatMap((q) => (q.question.expected ?? []).map(shapeOfExpected)));
    const [shape] = shapes;
    if (shapes.size !== 1 || shape === 'words') {
      continue;
    }
    const lines = exerciseLines(sheet, n);
    const i = lines.findIndex((l) => /\bExemple\b/.test(l));
    const answer = i < 0 ? null : exampleAnswer(lines[i]);
    if (answer && !fitsShape(answer, shape)) {
      out.push(
        problem(
          7,
          exerciseRef(sheet, n),
          sheet.file,
          sheet.headings[n] + i + 1,
          `exemple ${quote(answer, 40)} : les réponses sont ${SHAPE_NAMES[shape]}`,
        ),
      );
    }
  }
  return out;
};

// 8. Un choix multiple dont l'exercice ne dit pas qu'il y a plusieurs réponses
const choiceConsignes = (sheet: DeclaredSheet): Problem[] =>
  sheet.questions.flatMap((q) => {
    if (q.question.format !== 'choix-multiple') {
      return [];
    }
    const consigne = sheet.lines
      .slice((sheet.headings[q.question.exercise ?? 0] ?? 1) - 1, q.line)
      .join('\n');
    return SEVERAL.test(consigne)
      ? []
      : [
          problem(
            8,
            idRef(sheet, q.id),
            sheet.file,
            q.line,
            'choix multiple : la consigne ne dit pas qu’il y a plusieurs réponses',
          ),
        ];
  });

// ——— L'aide (14) ———

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const containsWord = (haystack: string, needle: string) =>
  new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(needle)}(?![\\p{L}\\p{N}])`, 'iu').test(haystack);

// Les réponses d'un exercice : ses formes acceptées et les noms de ses bonnes options
const answersOf = (sheet: DeclaredSheet, exercise: number) =>
  sheet.questions
    .filter((q) => q.question.exercise === exercise)
    .flatMap((q) => {
      const entry = entryOf(q);
      if (!entry || entry.value === null) {
        return [];
      }
      return isChoice(q.question.format)
        ? choicesOf(entry, q.question.format!)
        : (q.question.expected ?? []);
    })
    .map((a) => a.replace(/^\$|\$$/g, '').trim())
    .filter((a) => a.length > 1);

const leakingHints = (sheet: DeclaredSheet): Problem[] => {
  const out: Problem[] = [];
  const hintLines = sheet.lines
    .map((l, i) => ({ l, i }))
    .filter(({ l }) => /^:::+\s*indice\b/.test(l));
  const lineOf = (id: string | null, exercise: number) =>
    (id
      ? hintLines.find(({ l }) => l.includes(id))
      : hintLines.find(
          ({ l, i }) =>
            !/indice\s+ex/.test(l) &&
            i + 1 > (sheet.headings[exercise] ?? 0) &&
            i + 1 < (sheet.headings[exercise + 1] ?? Infinity),
        )
    )?.i ?? -1;
  const check = (levels: string[], exercise: number, ref: string, line: number) => {
    for (const answer of answersOf(sheet, exercise)) {
      if (levels.some((level) => containsWord(level, answer))) {
        out.push(
          problem(14, ref, sheet.file, line, `l'indice donne la réponse ${quote(answer, 40)}`),
        );
      }
    }
  };
  for (const [n, levels] of Object.entries(sheet.declared.form.hints)) {
    const exercise = Number(n);
    check(levels, exercise, exerciseRef(sheet, exercise), lineOf(null, exercise) + 1);
  }
  for (const [id, exercise] of sheet.declared.hintExercises) {
    const line = lineOf(id, exercise) + 1;
    const q = sheet.questions.find((x) => x.id === id);
    if (!q || q.question.exercise !== exercise) {
      out.push(
        problem(
          14,
          idRef(sheet, id),
          sheet.file,
          line,
          `indice de ${id}, qui n'est pas une question de l'exercice ${exercise}`,
        ),
      );
      continue;
    }
    check(
      sheet.declared.form.questionHints?.[q.question.ref] ?? [],
      exercise,
      idRef(sheet, id),
      line,
    );
  }
  return out;
};

// ——— Ce que le corrigé recopie de la fiche (16, 17) ———

// La première « unité » imprimée après un champ : un mot, jusqu'à une espace ou une ponctuation
const printedWord = (after: string) => /^[  ]*([^\s,;:.!?()|]+)/.exec(after)?.[1] ?? null;

const printedRightAfter = (after: string, unit: string) => {
  const rest = after.replace(/^[  ]/, '');
  return rest.startsWith(unit) && /^(?:[\s.,;:!?)|]|$)/.test(rest.slice(unit.length));
};

const formulasOf = (lines: string[]) =>
  lines.flatMap((l) => [...l.matchAll(/\$([^$]+)\$/g)].map(([, f]) => f.replace(/\s+/g, '')));

const copiedFromFiche = (chapter: DeclaredChapter, sheet: DeclaredSheet): Problem[] =>
  sheet.questions.flatMap((q) => {
    const entry = entryOf(q);
    const format = q.question.format;
    if (!entry || !format) {
      return [];
    }
    const out: Problem[] = [];
    const ref = idRef(sheet, q.id);
    const units = entry.options.units;
    // ce qui s'imprime : une formule en texte ($\Omega$ : Ω), sans le \ de fin de ligne
    const after = q.after
      .replace(/\$([^$]+)\$/g, (_, latex: string) => latexToText(latex))
      .replace(/\\$/, '');
    const word = printedWord(after);
    if (units?.length && !printedRightAfter(after, units[0])) {
      out.push(
        problem(
          17,
          ref,
          chapter.keyFile,
          entry.line,
          word
            ? `{unité ${units[0]}} : la fiche imprime ${quote(word, 20)} après le champ`
            : `{unité ${units[0]}} : aucune unité n'est imprimée après le champ`,
        ),
      );
    }
    if (
      !units?.length &&
      ['nombre', 'fraction', 'expression', 'liste'].includes(format) &&
      word &&
      UNITS.includes(word)
    ) {
      out.push(
        problem(
          16,
          ref,
          sheet.file,
          q.line,
          `champ suivi de l'unité ${quote(word, 20)}, sans {unité ${word}}`,
        ),
      );
    }
    if (entry.target !== undefined) {
      const target = entry.target.replace(/\s+/g, '');
      if (
        !formulasOf(exerciseLines(sheet, q.question.exercise ?? 0)).some((f) => f.includes(target))
      ) {
        out.push(
          problem(
            17,
            ref,
            chapter.keyFile,
            entry.line,
            `cible $${entry.target}$ absente des formules de l'énoncé`,
          ),
        );
      }
    }
    return out;
  });

export const problemsOf = (chapter: DeclaredChapter): Problem[] => [
  ...keyStructure(chapter),
  ...chapter.sheets.flatMap((sheet) => [
    ...syntax(sheet),
    ...entryLinks(chapter, sheet),
    ...entryFormats(chapter, sheet),
    ...entryOptions(chapter, sheet),
    ...duplicateForms(chapter, sheet),
    ...missingCriteria(chapter, sheet),
    ...unnamedZones(sheet),
    ...sameLabels(sheet),
    ...tooLong(sheet),
    ...exampleShapes(sheet),
    ...choiceConsignes(sheet),
    ...leakingHints(sheet),
    ...copiedFromFiche(chapter, sheet),
    ...emptyHeaders({ ...sheet, chapter: { code: sheet.code } }).map((d) => ({
      ...d,
      error: false,
    })),
  ]),
  ...mergedParagraphs({
    source: { code: chapter.code },
    keyFile: chapter.key ? chapter.keyFile : null,
    keyLines: chapter.keyLines,
  }).map((d) => ({ ...d, error: false })),
];

// « …/exercices-1.md:48 H01-f1-ex3-f : zone sous un tableau (vérification 2) »
export const describeProblem = (p: Problem, root: string) =>
  `${path.relative(root, p.file)}:${p.line} ${p.ref} : ${p.detail} (vérification ${p.check}${p.error ? ', erreur' : ''})`;
