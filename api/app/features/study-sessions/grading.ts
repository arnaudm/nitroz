import type { AnswerValue } from '../../models/Answer';
import type { Question } from '../tracks/worksheet';
import { asMath, isNumeric, matchesExpression, parseExpression, sameForm, sameValue } from './math';
import type { Expr } from './math';
import { unitOf, withoutUnit } from './units';

// La correction par règle, réponse par réponse : juste, à revoir, ou hors note
// (null) quand la feuille ne donne pas de réponse attendue. Une zone de calcul
// numérique se vérifie ici ; les autres, et les rédactions, passent par l'IA.

export const PASS_SCORE = 80;

// Les zones de calcul et de rédaction : corrigées par l'IA (US-22)
export const AI_GRADED = new Set(['calc', 'writing']);
export const MAX_ATTEMPTS = 3;

const MINUS = /[−–—]/g;
const SPACES = /[\s  ]/g;

// « 4,5 », « 4.5 », « −4,50 », « 12 000 » : une valeur ; sinon null
const asNumber = (value: string) => {
  const s = value.replace(MINUS, '-').replace(SPACES, '').replace(',', '.');
  return /^[+-]?\d+(\.\d+)?$/.test(s) ? Number(s) : null;
};

// « -3/2 », « − 3 / 2 » : une fraction écrite, sans la réduire
const asFraction = (value: string) => {
  const s = value.replace(MINUS, '-').replace(SPACES, '');
  return /^[+-]?\d+\/[+-]?\d+$/.test(s) ? s.replace(/^\+/, '') : null;
};

// Un mot ou une courte réponse : sans espaces en trop, guillemets ni point final ; la
// casse se compare à part (sameLetters)
const asText = (value: string) =>
  value
    .normalize('NFC')
    .replace(/[’‘`´]/g, "'")
    .replace(/[«»“”"]/g, '')
    .replace(MINUS, '-')
    // les espaces qui se suivent n'en font qu'une
    .replace(/[\s  ]+/g, ' ')
    // « 1;2;3 » vaut « 1 ; 2 ; 3 », « 25% » vaut « 25 % »
    .replace(/ ?([;,:%<>=]) ?/g, '$1')
    .trim()
    .replace(/[.!]+$/, '')
    .trim();

// Une réponse correspond-elle à une forme attendue ? Une valeur numérique peut être
// suivie de l'unité écrite après le champ dans la feuille (US-47), jamais d'une autre
export const matches = (value: string, expected: string, unit: string | null = null) => {
  const number = asNumber(expected);
  const fraction = number === null ? asFraction(expected) : null;
  if (number !== null || fraction !== null) {
    const bare = unit ? withoutUnit(value, unit) : null;
    return [value, ...(bare === null ? [] : [bare])].some((v) => {
      if (number !== null) {
        const given = asNumber(v);
        return given !== null && Math.abs(given - number) < 1e-9;
      }
      return asFraction(v) === fraction;
    });
  }
  return sameLetters(asText(value), asText(expected));
};

const withoutAccent = (letter: string) => letter.normalize('NFD').replace(/\p{M}/gu, '');

// Sans casse, et une majuscule sans accent vaut la lettre accentuée (« Etat », « ETAT »
// pour « État ») : c'est l'usage au clavier. Une minuscule garde son accent.
const sameLetters = (given: string, expected: string) => {
  const g = [...given];
  const e = [...expected];
  return (
    g.length === e.length &&
    g.every(
      (c, i) =>
        c.toLowerCase() === e[i].toLowerCase() ||
        (/[A-Z]/.test(c) && c.toLowerCase() === withoutAccent(e[i]).toLowerCase()),
    )
  );
};

// Une expression que la règle ne sait pas lire : l'IA tranche (voir submitWorksheet)
export const UNREADABLE = 'unreadable';

export const gradeAnswer = (
  question: Question,
  value: AnswerValue | null | undefined,
): boolean | null | typeof UNREADABLE => {
  if (question.kind === 'check') {
    if (!question.correct?.length) {
      return null;
    }
    const chosen = Array.isArray(value) ? value : [];
    return (
      chosen.length === question.correct.length && question.correct.every((i) => chosen.includes(i))
    );
  }
  if (question.kind === 'text' && question.expected?.length) {
    if (typeof value !== 'string') {
      return false;
    }
    let unreadable = false;
    for (const expected of question.expected) {
      const latex = asMath(expected);
      const ok =
        latex === null
          ? matches(value, expected, unitOf(question.after))
          : matchesExpression(value, latex, question.match ?? 'form');
      if (ok) {
        return true;
      }
      unreadable ||= ok === null;
    }
    return unreadable ? UNREADABLE : false;
  }
  return null;
};

const isInteger = (e: Expr) => e.type === 'num' || (e.type === 'neg' && e.arg.type === 'num');
// un nombre ou une fraction d'entiers (« 9/6 ») : un résultat, pas un calcul
const isPlainNumber = (e: Expr) =>
  isInteger(e) ||
  (e.type === 'div' && isInteger(e.left) && isInteger(e.right)) ||
  (e.type === 'frac' && isInteger(e.num) && isInteger(e.den));

const calcTarget = (text: string) => {
  const target = parseExpression(text);
  return target && isNumeric(target) && !isPlainNumber(target) ? target : null;
};

// L'expression d'un énoncé à une seule zone de calcul : « Calcule $A = \dfrac{2}{3} + …$ »,
// si l'énoncé n'en nomme qu'une
export const statementTarget = (statement: string) => {
  // \dfrac{2}{3} s'écrit 2/3 au clavier : la même écriture pour reconnaître l'énoncé recopié
  const targets = [...statement.matchAll(/\$\s*[A-Z]\s*=([^$]+)\$/g)].flatMap(
    ([, expr]) => calcTarget(expr.replace(/\\d?frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1)/($2)')) ?? [],
  );
  return targets.length === 1 ? targets[0] : null;
};

// Une zone de calcul numérique se vérifie sans IA. Le libellé porte l'expression
// (« e) 30−2×(4+6)÷5 : », « A=−3+4×(−2) »), sinon l'énoncé (statementTarget) ;
// chaque membre écrit doit la valoir.
// Juste : des étapes, toutes égales ; faux : une égalité fausse, ou ni étape ni
// calcul (le résultat seul, l'énoncé recopié) ; null : l'IA tranche.
export const gradeCalc = (
  label: string,
  answer: string,
  fromStatement: Expr | null = null,
): { correct: boolean; feedback: string | null } | null => {
  const target =
    calcTarget(
      label
        .replace(/^\s*[a-z]\)\s*/i, '')
        .replace(/^\s*[A-Z]\s*=/, '')
        .replace(/[\s:=]+$/, ''),
    ) ?? fromStatement;
  if (!target) {
    return null;
  }
  const lines: { text: string; members: Expr[] }[] = [];
  for (const line of answer.split('\n')) {
    // « A = -3 + (-8) » : le nom de l'expression n'est pas une étape
    const members = line
      .split('=')
      .map((m) => m.trim())
      .filter(Boolean)
      .filter((m, i) => i > 0 || !/^[A-Z]$/.test(m));
    const parsed = members.map(parseExpression);
    if (parsed.some((e) => !e || !isNumeric(e))) {
      return null;
    }
    if (parsed.length > 0) {
      lines.push({ text: line.trim(), members: parsed as Expr[] });
    }
  }
  const wrong = lines.find(({ members }) => members.some((m) => !sameValue(m, members[0])));
  if (wrong) {
    return { correct: false, feedback: `La ligne « ${wrong.text} » est fausse : vérifie-la.` };
  }
  const all = lines.flatMap((l) => l.members);
  if (all.length === 0 || !all.every((m) => sameValue(m, target))) {
    // des calculs posés à part (« 4+6=10 », « 2×10=20 ») : l'IA suit le fil
    return null;
  }
  if (all.some((m) => !isPlainNumber(m) && !sameForm(m, target))) {
    return { correct: true, feedback: null };
  }
  const copied = all.some((m) => !isPlainNumber(m));
  const result = all.some(isPlainNumber);
  return {
    correct: false,
    feedback:
      copied && result
        ? 'Écris les étapes entre le calcul de départ et le résultat.'
        : copied
          ? 'Continue le calcul : recopier l’énoncé ne suffit pas.'
          : 'Écris les étapes de ton calcul, pas seulement le résultat.',
  };
};

// La note : les réponses justes sur les réponses corrigées ; null si rien n'est corrigé
export const scoreOf = (results: (boolean | null)[]) => {
  const graded = results.filter((r) => r !== null);
  if (graded.length === 0) {
    return { score: null, passed: null };
  }
  const score = Math.round((100 * graded.filter(Boolean).length) / graded.length);
  return { score, passed: score >= PASS_SCORE };
};

// L'indice d'une question à revoir, selon son type ; jamais la réponse
const HINTS: Record<Question['kind'], string> = {
  text: 'Relis l’encadré « Méthode » de la fiche, puis refais pas à pas.',
  cell: 'Relis l’encadré « Méthode » de la fiche, puis refais pas à pas.',
  check: 'Relis les définitions de la fiche de cours.',
  calc: 'Écris chaque étape sur une ligne : l’erreur se voit mieux.',
  writing: 'Relis l’encadré « À retenir » : ta réponse doit reprendre ses mots clés.',
};

export const hintOf = (question: Question) => HINTS[question.kind];

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Ce qui manque, montré à l'élève. Celui de la règle ne cite que sa propre ligne ;
// celui de l'IA est caché s'il contient une réponse attendue de l'exercice.
export const feedbackFor = (
  question: Question,
  answer: { feedback: string | null; graded_by: string | null } | undefined,
  questions: Question[],
) => {
  const feedback = answer?.feedback;
  const prefix = /^.*-ex\d+-/.exec(question.ref)?.[0];
  if (!feedback || !prefix) {
    return null;
  }
  if (answer.graded_by === 'rule') {
    return feedback;
  }
  const text = feedback.replace(MINUS, '-');
  const leaks = questions
    .filter((q) => q.ref.startsWith(prefix))
    .flatMap((q) => q.expected ?? [])
    .map((v) => (asMath(v) ?? v).replace(MINUS, '-').trim())
    .filter(Boolean)
    .some((v) =>
      new RegExp(`(?<![\\p{L}\\p{N}.,])${escapeRegExp(v)}(?![\\p{L}\\p{N}]|[.,]\\d)`, 'iu').test(
        text,
      ),
    );
  return leaks ? null : feedback;
};
