// Le corrigé au format de US-52 (docs/03-specs/format-corrige.md) : « # Feuille N », puis
// « ## Exercice N » sans titre, un bloc « ::: correction » par exercice, une entrée par
// question sous son identifiant. Ce module le lit ; il ne déduit rien.

import { CHAPTER_CODE } from '../../shared/chapter-codes';

export const FIELD_FORMATS = ['nombre', 'fraction', 'expression', 'texte', 'liste'] as const;
export const CHOICE_FORMATS = ['choix', 'choix-multiple'] as const;
export const ZONE_FORMATS = ['calcul', 'rédaction'] as const;
export const FORMATS = [...FIELD_FORMATS, ...CHOICE_FORMATS, ...ZONE_FORMATS] as const;
export type DeclaredFormat = (typeof FORMATS)[number];

export const QUESTION_ID_PATTERN = /^ex\d+-[a-z]+$/;

export interface EntryOptions {
  // {unité U | V} : les écritures de l'unité que l'élève peut recopier ; la première est
  // celle que la fiche imprime
  units?: string[];
  tolerance?: number;
  // {toute écriture}
  anyForm?: boolean;
  // {casse}
  caseSensitive?: boolean;
  article?: boolean;
  // {accents} : pas de remarque sur les accents
  accents?: boolean;
  // {presque} : la remarque sur une lettre d'écart
  nearMiss?: boolean;
  order?: 'ordered' | 'unordered';
  // chaque option écrite, par son nom (« unité », « ±T »…), pour la vérification 9
  written: string[];
  unknown: string[];
}

export interface Criterion {
  kind: 'Attendu' | 'Accepté' | 'À revoir';
  text: string;
  line: number;
}

export interface KeyEntry {
  id: string;
  // la ligne de l'entrée dans corrige.md (1 = première ligne)
  line: number;
  // l'exercice dont la partie contient l'entrée
  exercise: number;
  // ce qui suit « = », sans les options ; null pour une zone
  value: string | null;
  options: EntryOptions;
  // ex2-a cible $…$ : l'expression en LaTeX, sans les $
  target?: string;
  // ex2-d hors note
  outOfScore?: boolean;
  criteria: Criterion[];
}

// ::: diagnostic d'un exercice du bilan d'entrée (US-59) : le chapitre vers lequel il
// renvoie quand il est raté, et le temps au-delà duquel une réponse juste est reconstruite
export interface KeyDiagnostic {
  line: number;
  chapter: string;
  // ce que l'exercice teste, lu par le parent
  tests: string;
  // par question, en millisecondes ; null : aucune réponse n'est classée « reconstruite »
  budgetMs: number | null;
}

export interface KeyExercise {
  number: number;
  line: number;
  // le texte écrit après « ## Exercice N », qui ne devrait pas y être (vérification 15)
  title: string | null;
  entries: KeyEntry[];
  // ce qui s'affiche sous l'exercice : sans bloc de correction ni encadré du parent ou des
  // erreurs fréquentes
  explanation: string;
  diagnostic?: KeyDiagnostic;
}

export interface KeyBox {
  line: number;
  markdown: string;
}

export interface KeySheet {
  number: number;
  line: number;
  exercises: KeyExercise[];
  parentNotes: KeyBox[];
  frequentErrors: KeyBox[];
}

export interface KeyProblem {
  check: 12 | 15;
  line: number;
  // l'identifiant, ou l'exercice (« ex2 »), quand le problème en a un
  id?: string;
  sheet?: number;
  detail: string;
}

export interface AnswerKeyDoc {
  sheets: KeySheet[];
  problems: KeyProblem[];
}

// Les options entre accolades, à la fin d'une entrée : « {article, presque} » ; une virgule
// entre deux chiffres est décimale : « {±0,5} »
export const parseEntryOptions = (raw: string): EntryOptions => {
  const options: EntryOptions = { written: [], unknown: [] };
  for (const option of raw
    .split(/(?<!\d),|,(?!\d)/)
    .map((o) => o.trim())
    .filter(Boolean)) {
    const unit = /^unité\s+(.+)$/.exec(option);
    const tolerance = /^±\s*(\d+(?:[.,]\d+)?)$/.exec(option);
    if (unit) {
      options.units = unit[1]
        .split('|')
        .map((u) => u.trim())
        .filter(Boolean);
      options.written.push('unité');
    } else if (tolerance) {
      options.tolerance = Number(tolerance[1].replace(',', '.'));
      options.written.push('±T');
    } else if (option === 'toute écriture') {
      options.anyForm = true;
      options.written.push(option);
    } else if (option === 'casse') {
      options.caseSensitive = true;
      options.written.push(option);
    } else if (option === 'article') {
      options.article = true;
      options.written.push(option);
    } else if (option === 'accents') {
      options.accents = true;
      options.written.push(option);
    } else if (option === 'presque') {
      options.nearMiss = true;
      options.written.push(option);
    } else if (/^dans l['’]ordre$/.test(option) || option === 'sans ordre') {
      options.written.push(option.startsWith('dans') ? "dans l'ordre" : 'sans ordre');
      options.order = option.startsWith('dans') ? 'ordered' : 'unordered';
    } else {
      options.unknown.push(option);
    }
  }
  return options;
};

// La valeur et ses options : les accolades d'une formule $…$ ne sont pas des options
export const splitOptions = (raw: string) => {
  const m = /\s*\{([^{}]*)\}\s*$/.exec(raw);
  if (!m || (raw.slice(0, m.index).match(/\$/g) ?? []).length % 2 === 1) {
    return { value: raw.trim(), options: parseEntryOptions('') };
  }
  return { value: raw.slice(0, m.index).trim(), options: parseEntryOptions(m[1]) };
};

// Les formes acceptées d'un nombre, d'une fraction, d'une expression, d'un texte
export const formsOf = (entry: KeyEntry) =>
  (entry.value ?? '')
    .split('|')
    .map((f) => f.trim())
    .filter(Boolean);

// Les éléments d'une liste, chacun avec ses formes
export const itemsOf = (entry: KeyEntry) =>
  (entry.value ?? '')
    .split(';')
    .map((item) =>
      item
        .split('|')
        .map((f) => f.trim())
        .filter(Boolean),
    )
    .filter((forms) => forms.length > 0);

// Les noms des bonnes options : un seul pour un choix (« ; » fait alors partie du nom),
// séparés par « ; » pour un choix multiple
export const choicesOf = (entry: KeyEntry, format: DeclaredFormat) =>
  format === 'choix'
    ? [(entry.value ?? '').trim()]
    : (entry.value ?? '')
        .split(';')
        .map((n) => n.trim())
        .filter(Boolean);

const ENTRY = /^(ex\d+-[a-z]+)(.*)$/;
const CRITERION = /^\s+(Attendu|Accepté|À revoir)\s*:\s*(.*)$/;
const BOX_OPEN = /^:::+\s*(\S+)/;
const BOX_CLOSE = /^:::+\s*$/;

// Une ligne du bloc de correction : une entrée, ou null si elle n'en est pas une
const parseEntry = (line: string, at: number, exercise: number): KeyEntry | null => {
  const m = ENTRY.exec(line);
  if (!m) {
    return null;
  }
  const [, id, rest] = m;
  const base = { id, line: at, exercise, criteria: [] as Criterion[] };
  const answer = /^\s*=\s*(.*)$/.exec(rest);
  if (answer) {
    return { ...base, ...splitOptions(answer[1]) };
  }
  const target = /^\s+cible\s+\$(.+)\$\s*$/.exec(rest);
  if (target) {
    return { ...base, value: null, options: parseEntryOptions(''), target: target[1].trim() };
  }
  if (/^\s+hors note\s*$/.test(rest)) {
    return { ...base, value: null, options: parseEntryOptions(''), outOfScore: true };
  }
  if (/^\s*$/.test(rest)) {
    return { ...base, value: null, options: parseEntryOptions('') };
  }
  return null;
};

const DIAGNOSTIC_KEYS = ['chapitre', 'teste', 'budget'];
const BUDGET = /^(\d+) s par question$/;

// Le bloc ::: diagnostic d'un exercice : « chapitre: M04 », « teste: … », « budget: 8 s par
// question ». Ce qui ne s'écrit pas ainsi est un problème de vérification 12.
const parseDiagnostic = (
  lines: string[],
  at: number,
  exercise: number,
  sheet: number | undefined,
): { diagnostic: KeyDiagnostic | null; problems: KeyProblem[] } => {
  const problems: KeyProblem[] = [];
  const id = `ex${exercise}`;
  const values = new Map<string, string>();
  lines.forEach((line, i) => {
    if (!line.trim()) {
      return;
    }
    const m = /^([\w-]+):\s*(.*)$/.exec(line);
    if (!m || !DIAGNOSTIC_KEYS.includes(m[1])) {
      problems.push({
        check: 12,
        line: at + i + 1,
        id,
        sheet,
        detail: `ligne du bloc diagnostic qui n'est pas une clé connue (${DIAGNOSTIC_KEYS.join(', ')}) : « ${line.trim().slice(0, 50)} »`,
      });
      return;
    }
    values.set(m[1], m[2].trim());
  });

  const chapter = values.get('chapitre') ?? '';
  const tests = values.get('teste') ?? '';
  const budget = values.get('budget');
  if (!CHAPTER_CODE.test(chapter)) {
    problems.push({
      check: 12,
      line: at,
      id,
      sheet,
      detail: chapter
        ? `chapitre « ${chapter} » du bloc diagnostic : un code de chapitre s'écrit M05 ou M0a`
        : 'bloc diagnostic sans « chapitre: »',
    });
  }
  if (!tests) {
    problems.push({ check: 12, line: at, id, sheet, detail: 'bloc diagnostic sans « teste: »' });
  }
  if (budget !== undefined && !BUDGET.test(budget)) {
    problems.push({
      check: 12,
      line: at,
      id,
      sheet,
      detail: `budget « ${budget} » du bloc diagnostic : il s'écrit « 8 s par question »`,
    });
  }
  if (problems.length > 0) {
    return { diagnostic: null, problems };
  }
  const seconds = budget === undefined ? null : Number(BUDGET.exec(budget)![1]);
  return {
    diagnostic: { line: at, chapter, tests, budgetMs: seconds === null ? null : seconds * 1000 },
    problems,
  };
};

export const parseAnswerKey = (markdown: string): AnswerKeyDoc => {
  const lines = markdown.split('\n');
  const problems: KeyProblem[] = [];
  const sheets: KeySheet[] = [];
  if (lines[0] === '---') {
    problems.push({
      check: 15,
      line: 1,
      detail: 'en-tête --- dans le corrigé : le titre vient de la fiche de cours',
    });
  }
  let sheet: KeySheet | null = null;
  let exercise: KeyExercise | null = null;
  // le bloc en cours : correction, encadré du parent ou des erreurs, autre encadré
  let block: { kind: string; line: number; lines: string[]; depth: number } | null = null;
  let explanation: string[] = [];
  let last: KeyEntry | null = null;

  const closeExercise = () => {
    if (exercise) {
      exercise.explanation = explanation.join('\n').trim();
    }
    explanation = [];
  };

  const startFrontMatter = lines[0] === '---' ? lines.indexOf('---', 1) + 1 : 0;
  for (let i = startFrontMatter; i < lines.length; i++) {
    const line = lines[i];
    const at = i + 1;
    if (block) {
      if (BOX_CLOSE.test(line) && block.depth === 0) {
        if (block.kind === 'pour-le-parent' || block.kind === 'erreurs-frequentes') {
          const box = { line: block.line, markdown: block.lines.join('\n').trim() };
          (block.kind === 'pour-le-parent' ? sheet!.parentNotes : sheet!.frequentErrors).push(box);
        }
        if (block.kind === 'diagnostic' && exercise) {
          const read = parseDiagnostic(block.lines, block.line, exercise.number, sheet?.number);
          problems.push(...read.problems);
          if (read.diagnostic) {
            exercise.diagnostic = read.diagnostic;
          }
        }
        block = null;
        last = null;
        continue;
      }
      if (block.kind === 'correction') {
        const criterion = CRITERION.exec(line);
        const entry = criterion ? null : parseEntry(line, at, exercise?.number ?? 0);
        if (criterion) {
          if (!last || last.value !== null) {
            problems.push({
              check: 12,
              line: at,
              id: last?.id,
              sheet: sheet?.number,
              detail: last
                ? `critère « ${criterion[1]} » sous ${last.id}, qui n'est pas une zone`
                : `critère « ${criterion[1]} » sans entrée au-dessus`,
            });
          } else {
            last.criteria.push({
              kind: criterion[1] as Criterion['kind'],
              text: criterion[2].trim(),
              line: at,
            });
          }
        } else if (entry) {
          exercise?.entries.push(entry);
          last = entry;
        } else if (line.trim()) {
          problems.push({
            check: 12,
            line: at,
            sheet: sheet?.number,
            detail: `ligne du bloc de correction qui n'est ni une entrée ni un critère : « ${line.trim().slice(0, 50)} »`,
          });
        }
        continue;
      }
      if (BOX_OPEN.test(line)) {
        block.depth++;
      } else if (BOX_CLOSE.test(line)) {
        block.depth--;
      }
      block.lines.push(line);
      continue;
    }
    const feuille = /^# Feuille (\d+)\s*$/.exec(line);
    if (feuille) {
      closeExercise();
      exercise = null;
      sheet = {
        number: Number(feuille[1]),
        line: at,
        exercises: [],
        parentNotes: [],
        frequentErrors: [],
      };
      sheets.push(sheet);
      continue;
    }
    if (line.startsWith('# ')) {
      problems.push({ check: 15, line: at, detail: `partie inattendue « ${line} »` });
      continue;
    }
    const heading = /^## Exercice (\d+)(.*)$/.exec(line);
    if (heading || line.startsWith('## ')) {
      closeExercise();
      if (!heading || !sheet) {
        problems.push({
          check: 15,
          line: at,
          sheet: sheet?.number,
          detail: sheet ? `partie inattendue « ${line} »` : `« ${line} » avant « # Feuille N »`,
        });
        exercise = null;
        continue;
      }
      const title = heading[2].trim() || null;
      if (title) {
        problems.push({
          check: 15,
          line: at,
          id: `ex${heading[1]}`,
          sheet: sheet.number,
          detail: `titre après le numéro (« ${line} ») : la partie s'écrit « ## Exercice ${heading[1]} »`,
        });
      }
      exercise = { number: Number(heading[1]), line: at, title, entries: [], explanation: '' };
      sheet.exercises.push(exercise);
      continue;
    }
    const open = BOX_OPEN.exec(line);
    if (
      open &&
      ['correction', 'pour-le-parent', 'erreurs-frequentes', 'diagnostic'].includes(open[1])
    ) {
      if ((open[1] === 'correction' || open[1] === 'diagnostic') && !exercise) {
        problems.push({
          check: 12,
          line: at,
          sheet: sheet?.number,
          detail: `bloc ${open[1] === 'correction' ? 'de correction' : 'diagnostic'} hors d’une partie « ## Exercice N »`,
        });
      }
      if (open[1] === 'diagnostic' && exercise?.diagnostic) {
        problems.push({
          check: 12,
          line: at,
          id: `ex${exercise.number}`,
          sheet: sheet?.number,
          detail: 'deux blocs diagnostic dans le même exercice',
        });
      }
      if (!sheet && open[1] !== 'correction') {
        problems.push({ check: 15, line: at, detail: `encadré ${open[1]} avant « # Feuille N »` });
      }
      block = { kind: sheet ? open[1] : 'ignored', line: at, lines: [], depth: 0 };
      last = null;
      continue;
    }
    if (exercise) {
      explanation.push(line);
    }
  }
  closeExercise();
  if (block) {
    problems.push({
      check: 12,
      line: block.line,
      sheet: sheet?.number,
      detail: `bloc ::: ${block.kind} sans « ::: » de fin`,
    });
  }
  return { sheets, problems };
};

// Les entrées d'une feuille, par identifiant (la première, s'il y en a deux)
export const entriesOf = (sheet: KeySheet | null | undefined) => {
  const byId = new Map<string, KeyEntry>();
  for (const entry of sheet?.exercises.flatMap((e) => e.entries) ?? []) {
    if (!byId.has(entry.id)) {
      byId.set(entry.id, entry);
    }
  }
  return byId;
};
