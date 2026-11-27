import type { AnswerValue } from '../../models/Answer';
import type { Question } from '../tracks/worksheet';
import { asMath, matchesExpression } from './math';

// La correction par règle, réponse par réponse : juste, à revoir, ou hors note
// (null) quand la feuille ne donne pas de réponse attendue. Les zones de calcul
// et de rédaction attendent l'IA (US-22) : hors note en attendant.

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

// Un mot ou une courte réponse : sans casse, espaces en trop, guillemets ni point final
const asText = (value: string) =>
  value
    .normalize('NFC')
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(/[«»“”"]/g, '')
    .replace(MINUS, '-')
    .replace(SPACES, ' ')
    // « 1;2;3 » vaut « 1 ; 2 ; 3 », « 25% » vaut « 25 % »
    .replace(/ ?([;,:%<>=]) ?/g, '$1')
    .trim()
    .replace(/[.!]+$/, '')
    .trim();

// Une réponse correspond-elle à une forme attendue ?
export const matches = (value: string, expected: string) => {
  const number = asNumber(expected);
  if (number !== null) {
    const given = asNumber(value);
    return given !== null && Math.abs(given - number) < 1e-9;
  }
  const fraction = asFraction(expected);
  if (fraction !== null) {
    return asFraction(value) === fraction;
  }
  return asText(value) === asText(expected);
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
          ? matches(value, expected)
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
