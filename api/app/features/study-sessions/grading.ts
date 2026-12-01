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
    // « coeur » vaut « cœur » : c'est l'usage au clavier
    .replace(/œ/g, 'oe')
    .replace(/Œ/g, 'OE')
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

// L'article en tête d'une réponse (« les », « l' », « de la »…), ou l'article seul
const ARTICLE = /^(?:(?:de )?l'|(?:le|la|les|une?|des|du|de la)(?: |$))\s*/i;

// « les tranchées » vaut « tranchées » : l'article ajouté devant une réponse attendue
// écrite sans ne la rend pas fausse. Une réponse attendue écrite avec son article
// l'exige (« la fibre »), un article seul (« le ») ou une lettre (« A ») reste exact.
const matchesWithoutArticle = (value: string, expected: string) => {
  const rest = withoutArticle(value, expected);
  return rest !== null && sameLetters(rest, asText(expected));
};

// La réponse sans son article, si la forme attendue s'écrit sans ; null sinon
const withoutArticle = (value: string, expected: string) => {
  const wanted = asText(expected);
  if (
    asNumber(expected) !== null ||
    asFraction(expected) !== null ||
    ARTICLE.test(wanted) ||
    [...wanted].length < 2
  ) {
    return null;
  }
  const given = asText(value);
  const rest = given.replace(ARTICLE, '');
  return rest !== '' && rest !== given ? rest : null;
};

// En français (F…), l'article est souvent l'objet de la question : homophones
// (« l'a » / « a »), pronoms (« le », « lui »), groupe nominal à recopier
const articleCounts = (question: Question) => question.ref.startsWith('F');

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
          ? matches(value, expected, unitOf(question.after)) ||
            (!articleCounts(question) && matchesWithoutArticle(value, expected))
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

// Presque juste (US-51) : le bon mot, à l'orthographe près. La réponse reste à revoir ;
// l'indice dit où regarder, jamais quelle lettre.
export const NEAR_MISS_ACCENTS = 'Presque ! Vérifie les accents.';
export const NEAR_MISS_SPELLING = 'Presque ! Vérifie l’orthographe.';

// Sans casse, ni accents, ni cédilles
const bareLetters = (s: string) => withoutAccent(s.toLowerCase());

// Sans trait d'union : « Sainte Hélène » est presque juste
const keyboardSpelling = (s: string) => bareLetters(s).replace(/-/g, ' ');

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
const oneLetterOff = (given: string, expected: string) => {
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

// L'indice d'une réponse en mots à revoir qui est presque juste ; null sinon. Jamais en
// français, où l'orthographe est souvent l'objet de la question, comme l'article ; jamais
// pour un nombre, une expression ou une lettre seule.
export const nearMissHint = (question: Question, value: AnswerValue | null | undefined) => {
  if (question.kind !== 'text' || typeof value !== 'string' || articleCounts(question)) {
    return null;
  }
  let hint: string | null = null;
  for (const expected of question.expected ?? []) {
    const wanted = asText(expected);
    if (
      asMath(expected) !== null ||
      asNumber(expected) !== null ||
      asFraction(expected) !== null ||
      [...wanted].length < 2
    ) {
      continue;
    }
    const rest = withoutArticle(value, expected);
    for (const given of [asText(value), ...(rest === null ? [] : [rest])]) {
      if (bareLetters(given) === bareLetters(wanted)) {
        return NEAR_MISS_ACCENTS;
      }
      const g = keyboardSpelling(given);
      const e = keyboardSpelling(wanted);
      if (g === e || oneLetterOff(g, e)) {
        hint = NEAR_MISS_SPELLING;
      }
    }
  }
  return hint;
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

// L'indice d'une question à revoir, selon son type ; jamais la réponse. Il vaut pour
// toutes les matières : il ne cite que ce que toute fiche de cours a.
const HINTS: Record<Question['kind'], string> = {
  text: 'Relis la partie de la fiche de cours qui en parle, puis réessaie.',
  cell: 'Relis la partie de la fiche de cours qui en parle, puis réessaie.',
  check: 'Relis les définitions de la fiche de cours.',
  calc: 'Écris chaque étape sur une ligne : l’erreur se voit mieux.',
  writing: 'Relis l’encadré « À retenir » : ta réponse doit reprendre ses mots clés.',
};

export const hintOf = (question: Question) => HINTS[question.kind];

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

// Les termes en gras de la ligne « Attendu » d'une zone, sans ce qui suit « À revoir ».
// Les blocs du corrigé suivent l'ordre des zones de l'exercice ; si leur nombre diffère,
// tous les blocs de l'exercice comptent.
export const expectedTerms = (answerKey: string, question: Question, questions: Question[]) => {
  const prefix = /^.*-ex\d+-/.exec(question.ref)?.[0];
  const zones = questions.filter(
    (q) => prefix && q.ref.startsWith(prefix) && AI_GRADED.has(q.kind),
  );
  const blocks = [...answerKey.matchAll(/^[ \t]*Attendu\b[^:\n]*:(.*)$/gm)].map(
    ([, line]) => line.split(/À revoir\s*:/)[0],
  );
  const own =
    blocks.length === zones.length
      ? [blocks[zones.findIndex((q) => q.ref === question.ref)] ?? '']
      : blocks;
  return own
    .flatMap((line) => [...line.matchAll(/\*\*(.+?)\*\*/g)].map(([, term]) => plain(term)))
    .map((term) => term.replace(/^[\s.,;:!?«»"'()]+|[\s.,;:!?«»"'()]+$/g, ''))
    .filter((term) => term && !LINK_WORDS.has(term));
};

// Le retour de l'IA reprend-il un terme attendu de la zone ? Un terme que l'élève voit
// déjà dans l'énoncé, ou qu'il a écrit lui-même, ne lui apprend rien : il ne compte pas.
const revealsExpectedTerm = (
  feedback: string,
  exercise: { statement: string; answerKey: string },
  question: Question,
  questions: Question[],
  value: AnswerValue | null | undefined,
) => {
  const text = plain(feedback);
  const seen = plain(`${exercise.statement}\n${typeof value === 'string' ? value : ''}`);
  return expectedTerms(exercise.answerKey, question, questions).some(
    (term) => containsTerm(text, term) && !containsTerm(seen, term),
  );
};

// « la phrase d) », « la case B » : désigner un item de l'énoncé dit lequel changer.
// « la phrase a été » ou « une phrase à corriger » ne désignent rien.
const NAMES_ITEM =
  /\b(?:phrases?|affirmations?|propositions?|cases?)\s+[a-z](?:\)|(?=\s*(?:[.,;:!?]|$|et\b|ou\b)))/i;

// Ce qui manque, montré à l'élève. Celui de la règle ne cite que sa propre ligne ;
// celui de l'IA est caché s'il contient une réponse attendue de l'exercice, un terme
// en gras de l'« Attendu » de la zone (exercise : l'énoncé et le corrigé), ou s'il
// désigne une phrase ou une case par sa lettre.
export const feedbackFor = (
  question: Question,
  answer:
    | { feedback: string | null; graded_by: string | null; value?: AnswerValue | null }
    | undefined,
  questions: Question[],
  exercise: { statement: string; answerKey: string } | null = null,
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
  if (leaks || NAMES_ITEM.test(feedback)) {
    return null;
  }
  return exercise && revealsExpectedTerm(feedback, exercise, question, questions, answer.value)
    ? null
    : feedback;
};
