import type { AnswerValue } from '../../models/Answer';
import type { EntryOptions } from '../tracks/answer-key';
import type { Question } from '../tracks/worksheet';
import {
  ARTICLE,
  NEAR_MISS_ACCENTS,
  NEAR_MISS_SPELLING,
  UNREADABLE,
  asFraction,
  asNumber,
  asText,
  keyboardSpelling,
  oneLetterOff,
  sameLetters,
  takesArticle,
  withoutAccent,
} from './grading';
import { asMath, matchesExpression } from './math';
import { withoutUnit } from './units';

// La correction d'une réponse au format de US-52 (docs/03-specs/format-corrige.md) : par
// le format que déclare la fiche et l'entrée du corrigé, ses formes et ses options. Rien
// ne dépend de la matière ni de la forme de la réponse attendue.

// La réponse, et la même sans l'unité recopiée ({unité U | V})
const withUnits = (value: string, units: string[] = []) => [
  value,
  ...units.flatMap((unit) => {
    const bare = withoutUnit(value, unit);
    return bare === null ? [] : [bare];
  }),
];

// Un nombre écrit (« 17 », « 4,5 », « 1/2 ») : en valeur pour un décimal, à ±T près ; une
// fraction telle qu'écrite
const matchesNumber = (value: string, form: string, options: EntryOptions) => {
  const number = asNumber(form);
  const fraction = number === null ? asFraction(form) : null;
  return withUnits(value, options.units).some((v) => {
    if (number !== null) {
      const given = asNumber(v);
      return given !== null && Math.abs(given - number) <= (options.tolerance ?? 0) + 1e-9;
    }
    return fraction !== null && asFraction(v) === fraction;
  });
};

// La réponse sans son article, si {article} l'accepte devant cette forme ; null sinon
const withoutArticle = (value: string, form: string, options: EntryOptions) => {
  if (!options.article || !takesArticle(form)) {
    return null;
  }
  const given = asText(value);
  const rest = given.replace(ARTICLE, '');
  return rest !== '' && rest !== given ? rest : null;
};

// Les écritures de la réponse que l'entrée compare : telle quelle, et sans son article
const candidates = (value: string, form: string, options: EntryOptions) => {
  const rest = withoutArticle(value, form, options);
  return [asText(value), ...(rest === null ? [] : [rest])];
};

// Un texte : lettre à lettre, sans la casse (sauf {casse}), une majuscule sans accent
// valant la lettre accentuée
const matchesText = (value: string, form: string, options: EntryOptions) =>
  candidates(value, form, options).some((c) =>
    sameLetters(c, asText(form), options.caseSensitive ?? false),
  );

// Aux accents près : les mêmes lettres sans accents ni cédilles (et sans la casse, sauf
// {casse}). Jamais pour une forme d'un seul caractère : « a » pour « à » est à revoir.
const bare = (s: string, options: EntryOptions) =>
  withoutAccent(options.caseSensitive ? s : s.toLowerCase());

const isWordForm = (form: string) =>
  asMath(form) === null &&
  asNumber(form) === null &&
  asFraction(form) === null &&
  [...asText(form)].length >= 2;

const nearByAccents = (value: string, form: string, options: EntryOptions) =>
  isWordForm(form) &&
  candidates(value, form, options).some((c) => bare(c, options) === bare(asText(form), options));

// Les éléments d'une réponse en liste : « ; » et le retour à la ligne s'il y en a ; sinon
// la virgule (sauf entre deux chiffres, une virgule décimale) et « et »
export const splitList = (value: string) =>
  value
    .split(/[;\n]/.test(value) ? /\s*[;\n]\s*/ : /\s*(?:(?<!\d),|,(?!\d)|\s+et\s+)\s*/)
    .map((item) => item.trim())
    .filter(Boolean);

// Un élément de liste : un nombre ou une fraction comme `nombre`, sinon un texte
const matchesItem = (
  given: string,
  forms: string[],
  options: EntryOptions,
  loose: boolean,
): boolean =>
  forms.some((form) =>
    asNumber(form) !== null || asFraction(form) !== null
      ? matchesNumber(given, form, options)
      : matchesText(given, form, options) || (loose && nearByAccents(given, form, options)),
  );

// loose : aux accents près, pour la remarque sur les accents
const matchesList = (value: string, items: string[][], options: EntryOptions, loose = false) => {
  const given = splitList(value);
  if (given.length !== items.length) {
    return false;
  }
  if (options.order === 'ordered') {
    return given.every((answer, i) => matchesItem(answer, items[i], options, loose));
  }
  // un élément donné pour chaque élément attendu, sans en prendre un deux fois
  const assign = (i: number, used: Set<number>): boolean =>
    i === given.length ||
    items.some(
      (forms, j) =>
        !used.has(j) &&
        matchesItem(given[i], forms, options, loose) &&
        assign(i + 1, new Set([...used, j])),
    );
  return assign(0, new Set());
};

export const gradeDeclared = (
  question: Question,
  value: AnswerValue | null | undefined,
): boolean | null | typeof UNREADABLE => {
  const entry = question.entry;
  if (!entry || entry.value === null) {
    return null;
  }
  if (typeof value !== 'string') {
    return false;
  }
  const { options } = entry;
  if (question.format === 'liste') {
    return matchesList(value, question.listItems ?? [], options);
  }
  const forms = question.expected ?? [];
  if (question.format === 'texte') {
    return forms.some((form) => matchesText(value, form, options));
  }
  let unreadable = false;
  for (const form of forms) {
    const latex = asMath(form);
    if (latex === null) {
      if (matchesNumber(value, form, options)) {
        return true;
      }
      continue;
    }
    const results = withUnits(value, options.units).map((v) =>
      matchesExpression(v, latex, options.anyForm ? 'value' : 'form'),
    );
    if (results.includes(true)) {
      return true;
    }
    unreadable ||= results.every((ok) => ok === null);
  }
  return unreadable ? UNREADABLE : false;
};

// Le retour d'une réponse à revoir : « Presque ! Vérifie les accents. » d'office (sauf
// {accents}), « Presque ! Vérifie l'orthographe. » avec {presque} ; null sinon
export const declaredNearMiss = (question: Question, value: AnswerValue | null | undefined) => {
  const entry = question.entry;
  if (!entry || typeof value !== 'string') {
    return null;
  }
  const { options } = entry;
  if (question.format === 'liste') {
    return !options.accents && matchesList(value, question.listItems ?? [], options, true)
      ? NEAR_MISS_ACCENTS
      : null;
  }
  if (question.format !== 'texte') {
    return null;
  }
  const forms = question.expected ?? [];
  if (!options.accents && forms.some((form) => nearByAccents(value, form, options))) {
    return NEAR_MISS_ACCENTS;
  }
  if (!options.nearMiss) {
    return null;
  }
  return forms.some(
    (form) =>
      isWordForm(form) &&
      candidates(value, form, options).some((c) => {
        const g = keyboardSpelling(c);
        const e = keyboardSpelling(asText(form));
        return g === e || oneLetterOff(g, e);
      }),
  )
    ? NEAR_MISS_SPELLING
    : null;
};
