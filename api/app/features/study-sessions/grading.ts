import type { AnswerValue } from '../../models/Answer';
import { exerciseOf } from '../tracks/worksheet';
import type { Question } from '../tracks/worksheet';
import { asMath, isNumeric, parseExpression, sameForm, sameValue } from './math';
import type { Expr } from './math';
import { gradeDeclared, declaredNearMiss } from './declared-grading';

// La correction par règle, réponse par réponse : juste, à revoir, ou hors note (null)
// quand le corrigé ne donne pas de réponse. Les champs se vérifient par l'entrée de leur
// question (declared-grading.ts) ; une zone de calcul qui a une cible, ici ; les autres
// zones passent par l'IA.

export const PASS_SCORE = 80;

// Les zones de calcul et de rédaction : corrigées par l'IA (US-22)
export const AI_GRADED = new Set(['calc', 'writing']);
export const MAX_ATTEMPTS = 3;

const MINUS = /[−–—]/g;
const SPACES = /[\s  ]/g;

// « 4,5 », « 4.5 », « −4,50 », « 12 000 » : une valeur ; sinon null
export const asNumber = (value: string) => {
  const s = value.replace(MINUS, '-').replace(SPACES, '').replace(',', '.');
  return /^[+-]?\d+(\.\d+)?$/.test(s) ? Number(s) : null;
};

// « -3/2 », « − 3 / 2 » : une fraction écrite, sans la réduire
export const asFraction = (value: string) => {
  const s = value.replace(MINUS, '-').replace(SPACES, '');
  return /^[+-]?\d+\/[+-]?\d+$/.test(s) ? s.replace(/^\+/, '') : null;
};

// Un mot ou une courte réponse : sans espaces en trop, guillemets ni point final ; la
// casse se compare à part (sameLetters)
export const asText = (value: string) =>
  value
    .normalize('NFC')
    .replace(/[’‘`´]/g, "'")
    .replace(/[«»“”"]/g, '')
    .replace(MINUS, '-')
    // « coeur » vaut « cœur » : c'est l'usage au clavier
    .replace(/œ/g, 'oe')
    .replace(/Œ/g, 'OE')
    // les espaces qui se suivent n'en font qu'une
    .replace(/[\s  ]+/g, ' ')
    // « 1;2;3 » vaut « 1 ; 2 ; 3 », « 25% » vaut « 25 % », « [-2;5] » vaut « [ -2 ; 5 ] »,
    // « n=n+1 » vaut « n = n + 1 »
    .replace(/ ?([;,:%<>=+\-*/()[\]!?]) ?/g, '$1')
    // un guillemet simple, mais pas l'apostrophe : « print('a') » vaut « print("a") »
    .replace(/(?<![\p{L}\d])'|'(?![\p{L}\d ])/gu, '')
    .trim()
    .replace(/[.!]+$/, '')
    .trim();

// L'article en tête d'une réponse (« les », « l' », « de la »…), ou l'article seul
export const ARTICLE = /^(?:(?:de )?l'|(?:le|la|les|une?|des|du|de la)(?: |$))\s*/i;

// Une forme attendue devant laquelle l'élève peut ajouter un article : ni un nombre,
// ni une fraction, ni une forme qui a déjà le sien, ni une lettre seule
export const takesArticle = (expected: string) => {
  const wanted = asText(expected);
  return (
    asNumber(expected) === null &&
    asFraction(expected) === null &&
    !ARTICLE.test(wanted) &&
    [...wanted].length >= 2
  );
};

export const withoutAccent = (letter: string) => letter.normalize('NFD').replace(/\p{M}/gu, '');

const SUBSCRIPT_DIGITS = '₀₁₂₃₄₅₆₇₈₉';

// Un chiffre en indice de la forme vaut le même chiffre écrit normalement (« CO2 » pour
// « CO₂ »), jamais en exposant (« CO² ») : la barre aide à l'écrire sans l'exiger
const sameDigit = (given: string, expected: string) =>
  SUBSCRIPT_DIGITS.includes(expected) && given === String(SUBSCRIPT_DIGITS.indexOf(expected));

// Sans casse, et une majuscule sans accent vaut la lettre accentuée (« Etat », « ETAT »
// pour « État ») : c'est l'usage au clavier. Une minuscule garde son accent. {casse} :
// les lettres telles qu'écrites (« Co » n'est pas « CO »).
export const sameLetters = (given: string, expected: string, caseSensitive = false) => {
  const g = [...given];
  const e = [...expected];
  return (
    g.length === e.length &&
    g.every(
      (c, i) =>
        c === e[i] ||
        sameDigit(c, e[i]) ||
        (!caseSensitive &&
          (c.toLowerCase() === e[i].toLowerCase() ||
            (/[A-Z]/.test(c) && c.toLowerCase() === withoutAccent(e[i]).toLowerCase()))),
    )
  );
};

// Une expression que la règle ne sait pas lire : l'IA tranche (voir submitWorksheet)
export const UNREADABLE = 'unreadable';

export const gradeAnswer = (
  question: Question,
  value: AnswerValue | null | undefined,
): boolean | null | typeof UNREADABLE => {
  if (question.kind === 'text') {
    return gradeDeclared(question, value);
  }
  if (question.kind === 'check') {
    if (!question.correct?.length) {
      return null;
    }
    const chosen = Array.isArray(value) ? value : [];
    return (
      chosen.length === question.correct.length && question.correct.every((i) => chosen.includes(i))
    );
  }
  return null;
};

// Presque juste (US-51) : le bon mot, aux accents ou à l'orthographe près. La réponse
// reste à revoir ; l'indice dit où regarder, jamais quelle lettre.
export const NEAR_MISS_ACCENTS = 'Presque ! Vérifie les accents.';
export const NEAR_MISS_SPELLING = 'Presque ! Vérifie l’orthographe.';

// Sans trait d'union : « Sainte Hélène » est presque juste
export const keyboardSpelling = (s: string) => withoutAccent(s.toLowerCase()).replace(/-/g, ' ');

const isLetter = (c: string | undefined) => c !== undefined && /\p{L}/u.test(c);

// Le nombre de lettres du mot qui contient la position i
const wordLength = (text: string[], i: number) => {
  let start = i;
  let end = i;
  while (isLetter(text[start - 1])) {
    start--;
  }
  while (isLetter(text[end])) {
    end++;
  }
  return end - start;
};

const same = (a: string[], b: string[]) => a.join('') === b.join('');

// Une lettre d'écart (en trop, en moins, remplacée, ou deux voisines inversées), jamais un
// chiffre, dans un mot d'au moins 5 lettres de la forme attendue : sur un mot court, une
// lettre change le mot (« ADN » et « ARN »)
export const oneLetterOff = (given: string, expected: string) => {
  const g = [...given];
  const e = [...expected];
  let i = 0;
  while (i < g.length && i < e.length && g[i] === e[i]) {
    i++;
  }
  // les caractères qui diffèrent, et leur place dans la forme attendue
  let differ: (string | undefined)[];
  let at = i;
  if (g.length === e.length && same(g.slice(i + 1), e.slice(i + 1))) {
    differ = [g[i], e[i]];
  } else if (
    g.length === e.length &&
    g[i] === e[i + 1] &&
    g[i + 1] === e[i] &&
    same(g.slice(i + 2), e.slice(i + 2))
  ) {
    differ = [g[i], e[i]];
  } else if (g.length === e.length + 1 && same(g.slice(i + 1), e.slice(i))) {
    differ = [g[i]];
    at = isLetter(e[i - 1]) ? i - 1 : i;
  } else if (g.length + 1 === e.length && same(g.slice(i), e.slice(i + 1))) {
    differ = [e[i]];
  } else {
    return false;
  }
  return differ.every(isLetter) && wordLength(e, at) >= 5;
};

// Le retour d'une réponse à revoir : la remarque sur les accents ou sur l'orthographe
export const nearMissHint = (question: Question, value: AnswerValue | null | undefined) =>
  declaredNearMiss(question, value);

const isInteger = (e: Expr) => e.type === 'num' || (e.type === 'neg' && e.arg.type === 'num');
// un nombre ou une fraction d'entiers (« 9/6 ») : un résultat, pas un calcul
export const isPlainNumber = (e: Expr) =>
  isInteger(e) ||
  (e.type === 'div' && isInteger(e.left) && isInteger(e.right)) ||
  (e.type === 'frac' && isInteger(e.num) && isInteger(e.den));

// La cible d'une zone de calcul, écrite dans le corrigé (« ex2-a cible $…$ ») : null
// sans cible, ou si elle n'est pas numérique ; l'IA corrige alors
export const calcTargetOf = (question: Question) => {
  if (question.target === undefined) {
    return null;
  }
  // \\dfrac{2}{3} s'écrit 2/3 au clavier : la même écriture, pour reconnaître l'énoncé recopié
  const target = parseExpression(
    question.target
      .replace(/^\$|\$$/g, '')
      .replace(/\\[dt]?frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1)/($2)'),
  );
  return target && isNumeric(target) ? target : null;
};

// Une seule opération entre deux nombres (« 0,8 × 250 », « 12 ÷ 1,2 ») : le calcul suivi
// de son résultat est juste, il n'y a pas d'étape entre les deux
const isNumber = (e: Expr) => e.type === 'num' || (e.type === 'neg' && e.arg.type === 'num');
const singleOperation = (e: Expr) =>
  (e.type === 'add' && e.terms.length === 2 && e.terms.every(isNumber)) ||
  (e.type === 'mul' && e.factors.length === 2 && e.factors.every(isNumber)) ||
  ((e.type === 'div' || e.type === 'frac') &&
    isNumber(e.type === 'div' ? e.left : e.num) &&
    isNumber(e.type === 'div' ? e.right : e.den));

// Une zone de calcul numérique se vérifie sans IA : chaque membre écrit doit valoir la
// cible. Juste : des étapes, toutes égales ; faux : une égalité fausse, ou ni étape ni
// calcul (le résultat seul, l'énoncé recopié) ; null : l'IA tranche.
export const gradeCalcAgainst = (
  target: Expr | null,
  answer: string,
): { correct: boolean; feedback: string | null } | null => {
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
  // l'énoncé recopié (« 12 ÷ 1,2 » se lit aussi comme un nombre), et un résultat
  const copied = all.some((m) => !isPlainNumber(m) || sameForm(m, target));
  const result = all.some((m) => isPlainNumber(m) && !sameForm(m, target));
  const single = singleOperation(target);
  if (single && copied && result) {
    return { correct: true, feedback: null };
  }
  return {
    correct: false,
    feedback:
      copied && result
        ? 'Écris les étapes entre le calcul de départ et le résultat.'
        : copied
          ? 'Continue le calcul : recopier l’énoncé ne suffit pas.'
          : single
            ? 'Écris le calcul, puis son résultat.'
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

// L'indice d'une question à revoir, selon son type ; jamais la réponse. Il vaut pour
// toutes les matières : il ne cite que ce que toute fiche de cours a.
const HINTS: Record<Question['kind'], string> = {
  text: 'Relis la partie de la fiche de cours qui en parle, puis réessaie.',
  check: 'Relis les définitions de la fiche de cours.',
  calc: 'Écris chaque étape sur une ligne : l’erreur se voit mieux.',
  writing: 'Relis l’encadré « À retenir » : ta réponse doit reprendre ses mots clés.',
};

// La feuille 2 se fait sans le cours : son indice n'y renvoie pas
const SECOND_SHEET_HINTS: Record<Question['kind'], string> = {
  text: 'Relis la consigne et l’exemple de l’exercice, puis réessaie.',
  check: 'Relis chaque proposition jusqu’au bout avant de choisir.',
  calc: HINTS.calc,
  writing: 'Relis la question : ta réponse doit y répondre avec les mots du sujet.',
};

// exercise : les niveaux de l'indice de son exercice (::: indice) ; attempt : l'essai
// corrigé, 1 pour le premier niveau, 2 et plus pour le second s'il existe
export const hintOf = (question: Question, exercise: string[] = [], attempt = 1) =>
  exercise[Math.min(attempt, exercise.length) - 1] ??
  (/-f2-/.test(question.ref) ? SECOND_SHEET_HINTS : HINTS)[question.kind];

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Sans casse, accents, ni $ de formule : « l’Empire Ottoman » vaut « l'empire ottoman »
const plain = (s: string) =>
  withoutAccent(s.normalize('NFC').toLowerCase())
    .replace(/[’‘`´]/g, "'")
    .replace(/œ/g, 'oe')
    .replace(MINUS, '-')
    .replace(/\$/g, '')
    .replace(/[\s  ]+/g, ' ')
    .trim();

const containsTerm = (text: string, term: string) =>
  new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(term)}(?![\\p{L}\\p{N}])`, 'u').test(text);

// Les mots de liaison mis en gras pour la méthode (« **donc** ») ne sont pas des réponses
const LINK_WORDS = new Set(['et', 'ou', 'donc', 'car', 'or', 'mais', 'puis']);

// Les termes en gras des lignes « Attendu » d'une zone, sans ce qui suit « À revoir » :
// answerKey ne porte que les critères de sa zone (zoneForAi)
export const expectedTerms = (answerKey: string) =>
  [...answerKey.matchAll(/^[ \t]*Attendu\b[^:\n]*:(.*)$/gm)]
    .map(([, line]) => line.split(/À revoir\s*:/)[0])
    .flatMap((line) => [...line.matchAll(/\*\*(.+?)\*\*/g)].map(([, term]) => plain(term)))
    .map((term) => term.replace(/^[\s.,;:!?«»"'()]+|[\s.,;:!?«»"'()]+$/g, ''))
    .filter((term) => term && !LINK_WORDS.has(term));

// Le retour de l'IA reprend-il un terme attendu de la zone ? Un terme que l'élève voit
// déjà dans l'énoncé, ou qu'il a écrit lui-même, ne lui apprend rien : il ne compte pas.
const revealsExpectedTerm = (
  feedback: string,
  exercise: { statement: string; answerKey: string },
  value: AnswerValue | null | undefined,
) => {
  const text = plain(feedback);
  const seen = plain(`${exercise.statement}\n${typeof value === 'string' ? value : ''}`);
  return expectedTerms(exercise.answerKey).some(
    (term) => containsTerm(text, term) && !containsTerm(seen, term),
  );
};

// « la phrase d) », « la case B » : désigner un item de l'énoncé dit lequel changer.
// « la phrase a été » ou « une phrase à corriger » ne désignent rien.
const NAMES_ITEM =
  /\b(?:phrases?|affirmations?|propositions?|cases?)\s+[a-z](?:\)|(?=\s*(?:[.,;:!?]|$|et\b|ou\b)))/i;

// Ce qui manque, montré à l'élève. Celui de la règle ne cite que sa propre ligne ;
// celui de l'IA est caché s'il contient une réponse attendue de l'exercice, le nom de la
// bonne option d'un de ses choix, un terme en gras de l'« Attendu » de la zone
// (exercise : l'énoncé et le corrigé), ou s'il désigne une phrase ou une case par sa lettre.
export const feedbackFor = (
  question: Question,
  answer:
    | { feedback: string | null; graded_by: string | null; value?: AnswerValue | null }
    | undefined,
  questions: Question[],
  exercise: { statement: string; answerKey: string } | null = null,
) => {
  const feedback = answer?.feedback;
  if (!feedback || !exerciseOf(question)) {
    return null;
  }
  if (answer.graded_by === 'rule') {
    return feedback;
  }
  const text = feedback.replace(MINUS, '-');
  const sameExercise = questions.filter((q) => exerciseOf(q) === exerciseOf(question));
  // le nom de la bonne option d'un choix, comme mot entier : « Faux », « la guerre totale »
  const namesRightOption = sameExercise
    .flatMap((q) => (q.correct ?? []).map((i) => q.optionNames?.[i]))
    .map((name) => (name === undefined ? '' : plain(name)))
    .some((name) => name !== '' && containsTerm(plain(feedback), name));
  const leaks = sameExercise
    .flatMap((q) => q.expected ?? [])
    .map((v) => (asMath(v) ?? v).replace(MINUS, '-').trim())
    .filter(Boolean)
    .some((v) =>
      new RegExp(`(?<![\\p{L}\\p{N}.,])${escapeRegExp(v)}(?![\\p{L}\\p{N}]|[.,]\\d)`, 'iu').test(
        text,
      ),
    );
  if (leaks || namesRightOption || NAMES_ITEM.test(feedback)) {
    return null;
  }
  return exercise && revealsExpectedTerm(feedback, exercise, answer.value) ? null : feedback;
};
