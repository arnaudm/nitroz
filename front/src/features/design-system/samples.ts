import { renderToString } from 'katex';

import type {
  ExpectedAnswer,
  Question,
  Result,
  StudySession,
  Worksheet,
} from '@/features/study-sessions/types';
import type { Session, Today } from '@/features/today/types';

// Les données d'exemple de la page /ds : de quoi rendre les vrais composants, sans API

export const SUBJECTS = [
  ['maths', 'Maths'],
  ['francais', 'Français'],
  ['histoire', 'Histoire'],
  ['geographie', 'Géographie'],
  ['emc', 'EMC'],
  ['physique-chimie', 'Physique-chimie'],
  ['svt', 'SVT'],
  ['technologie', 'Technologie'],
  ['ses', 'SES'],
  ['snt', 'SNT'],
] as const;

const M02 = { code: 'M02', title: 'Puissances', subject: 'maths', subjectName: 'Mathématiques' };
const H03 = {
  code: 'H03',
  title: 'La Première Guerre mondiale',
  subject: 'histoire',
  subjectName: 'Histoire',
};

const session = (over: Partial<Session>): Session => ({
  status: 'todo',
  kind: 'new',
  chapter: M02,
  stars: 0,
  minutes: 20,
  program: [],
  exercises: [],
  score: null,
  passed: null,
  step: null,
  ...over,
});

export const MATHS_TODO = session({
  kind: 'worksheet2',
  stars: 1,
  minutes: 15,
  program: ['Feuille 2, sans regarder le cours'],
  exercises: [
    { label: 'Exercice 1', title: 'Écrire une puissance', done: false },
    { label: 'Exercice 2', title: 'Puissances de 10', done: false },
  ],
});

export const MATHS_DONE = session({
  status: 'done',
  kind: 'worksheet2',
  stars: 2,
  minutes: 15,
  score: 89,
  passed: true,
});

export const HISTORY_NEXT = session({ chapter: H03 });

export const HISTORY_TODO = session({
  chapter: H03,
  program: ['Fiche de cours', 'Feuille 1'],
  exercises: [
    { label: 'Exercice 1', title: 'Les dates clés', done: false },
    { label: 'Exercice 2', title: 'La vie dans les tranchées', done: false },
  ],
});

export const STREAK: Today['streak'] = {
  days: 9,
  missesLeft: 1,
  savedYesterday: false,
  week: [
    { date: '2026-11-23', state: 'done', today: false },
    { date: '2026-11-24', state: 'done', today: false },
    { date: '2026-11-25', state: 'missed', today: false },
    { date: '2026-11-26', state: 'done', today: false },
    { date: '2026-11-27', state: 'rest', today: false },
    { date: '2026-11-28', state: 'done', today: true },
    { date: '2026-11-29', state: 'upcoming', today: false },
  ],
};

// Un vrai/faux : un choix unique par ligne, en boutons ronds
const TRUE_FALSE = {
  a: 'a) La Première Guerre mondiale commence en 1916.',
  b: 'b) Verdun est une bataille de 1916.',
  c: 'c) L’armistice est signé le 11 novembre 1918.',
};

// Une feuille d'exercices : un emplacement [data-q] par champ, comme la rend l'API
export const QUESTIONS: Question[] = [
  { ref: 'ds-ex1-a', kind: 'text', required: true, label: 'a) (−6) × 4', math: false, width: 6 },
  {
    ref: 'ds-ex1-b',
    kind: 'text',
    required: true,
    label: 'b) 4/6 simplifiée',
    math: true,
    width: 6,
  },
  {
    ref: 'ds-ex2-a',
    kind: 'text',
    required: true,
    label: 'Le génocide des Juifs s’appelle la',
    math: false,
    width: 10,
  },
  {
    ref: 'ds-ex3-a',
    kind: 'check',
    required: true,
    label: 'Dans « Il semble fatigué », fatigué est',
    options: 3,
    math: false,
  },
  { ref: 'ds-ex4-a', kind: 'writing', required: true, label: 'Rédaction', lines: 3, math: false },
  ...(['a', 'b', 'c'] as const).map((row): Question => ({
    ref: `ds-ex5-${row}`,
    kind: 'check',
    required: true,
    label: TRUE_FALSE[row],
    options: 2,
    single: true,
    math: false,
  })),
];

const WORKSHEET_HTML = `
<h2>Exercice 1 : calculer</h2>
<p>a) (−6) × 4 = <span data-q="ds-ex1-a"></span></p>
<p>b) 4/6 simplifiée = <span data-q="ds-ex1-b"></span></p>
<h2>Exercice 2 : texte court</h2>
<p>Le génocide des Juifs s’appelle la <span data-q="ds-ex2-a"></span>.</p>
<h2>Exercice 3 : cases à cocher</h2>
<p>Dans « Il semble fatigué », <i>fatigué</i> est :</p>
<p><span data-q="ds-ex3-a" data-option="0"></span> COD <span data-q="ds-ex3-a" data-option="1"></span> attribut du sujet <span data-q="ds-ex3-a" data-option="2"></span> COI</p>
<h2>Exercice 4 : rédaction</h2>
<p>Raconte en quelques lignes la vie des soldats dans les tranchées.</p>
<div data-q="ds-ex4-a"></div>
<h2>Exercice 5 : vrai ou faux, un choix unique</h2>
<table><thead><tr><th>Phrase</th><th>Vrai</th><th>Faux</th></tr></thead><tbody>
${(['a', 'b', 'c'] as const)
  .map(
    (row) =>
      `<tr><td>${TRUE_FALSE[row]}</td><td><span data-q="ds-ex5-${row}" data-option="0"></span></td><td><span data-q="ds-ex5-${row}" data-option="1"></span></td></tr>`,
  )
  .join('')}
</tbody></table>
`;

export const WORKSHEET: Worksheet = {
  number: 1,
  attempt: 1,
  html: WORKSHEET_HTML,
  questions: QUESTIONS,
  answers: {},
  locked: [],
  calculator: null,
};

// « formule » : un champ texte et une zone de rédaction avec la barre des exposants et
// des indices (US-52)
export const FORMULA_QUESTIONS: Question[] = [
  {
    ref: 'ds-f-ex1-b',
    kind: 'text',
    required: true,
    label: 'b) Le gaz que les muscles rejettent (sa formule chimique) :',
    math: false,
    width: 6,
    formula: true,
  },
  {
    ref: 'ds-f-ex2-a',
    kind: 'writing',
    required: true,
    label: 'Écris l’équation de la combustion du carbone.',
    lines: 2,
    math: false,
    formula: true,
  },
];

export const FORMULA_HTML = `
<h2>Exercice 1 : un champ « formule »</h2>
<p>b) Le gaz que les muscles rejettent (sa formule chimique) : <span data-q="ds-f-ex1-b"></span> pendant l’effort.</p>
<h2>Exercice 2 : une zone « formule »</h2>
<p>Écris l’équation de la combustion du carbone.</p>
<div data-q="ds-f-ex2-a"></div>
`;

export const CORRECTED: { worksheet: Worksheet; result: Result } = {
  worksheet: {
    ...WORKSHEET,
    answers: {
      'ds-ex1-a': '-24',
      'ds-ex1-b': '\\frac{4}{6}',
      'ds-ex2-a': 'Shoah',
      'ds-ex3-a': [1],
      'ds-ex4-a': 'Les soldats vivent dans la boue et le froid, sous les bombardements.',
      'ds-ex5-a': [1],
      'ds-ex5-b': [1],
      'ds-ex5-c': [1],
    },
  },
  result: {
    score: 75,
    passed: false,
    attempt: 1,
    marks: {
      'ds-ex1-a': true,
      'ds-ex1-b': false,
      'ds-ex2-a': true,
      'ds-ex3-a': true,
      'ds-ex4-a': null,
      'ds-ex5-a': true,
      'ds-ex5-b': false,
      'ds-ex5-c': false,
    },
    hints: { 'ds-ex1-b': 'Divise le haut et le bas par le même nombre.' },
    exerciseHints: { 5: 'Relis chaque proposition jusqu’au bout avant de choisir.' },
    feedback: {},
    redoCount: 3,
    // à revoir et modifiable : la ligne c) ; à revoir et en lecture seule : la ligne b)
    editable: ['ds-ex5-c'],
    pending: false,
    improved: null,
    canRetry: true,
    aiUngraded: 0,
  },
};

// La feuille corrigée (US-48) : l'explication sous chaque exercice, les erreurs fréquentes
// en fin de feuille, la réponse attendue de chaque question ; l'adulte a « Pour le parent »
const explanation = (n: number, body: string) =>
  `<div class="box methode corrige-exercice"><h3 class="box-title">Corrigé de l’exercice ${n}</h3>${body}</div>`;

const KEY_HTML = WORKSHEET_HTML.replace(
  '<h2>Exercice 2',
  `${explanation(1, `<p>a) (−6) × 4 = −24 : deux signes différents, le produit est négatif.</p><p>b) On divise par 2 : ${renderToString('\\dfrac{4}{6} = \\dfrac{2}{3}')}.</p>`)}<h2>Exercice 2`,
)
  .replace('<h2>Exercice 3', `${explanation(2, '<p>La <strong>Shoah</strong>.</p>')}<h2>Exercice 3`)
  .replace(
    '<h2>Exercice 4',
    `${explanation(3, '<p><em>fatigué</em> est <strong>attribut du sujet</strong> : « sembler » est un verbe d’état.</p>')}<h2>Exercice 4`,
  )
  .replace(
    '<h2>Exercice 5',
    `${explanation(4, '<p>Réponse modèle : <em>Les soldats vivent dans des tranchées boueuses, sous les obus, loin de leur famille.</em></p>')}<h2>Exercice 5`,
  )
  .concat(
    explanation(5, '<p>a) Vrai · b) Faux : le traité est signé en 1919 · c) Faux : à Verdun.</p>'),
    '<div class="box piege erreurs-frequentes"><div class="box-title">Erreurs fréquentes à surveiller</div><ul><li>Oublier de simplifier la fraction jusqu’au bout.</li><li>Confondre attribut et COD.</li></ul></div>',
  );

export const ANSWER_KEY: { html: string; expected: Record<string, ExpectedAnswer> } = {
  html: KEY_HTML,
  expected: {
    'ds-ex1-a': { html: '-24' },
    'ds-ex1-b': { html: renderToString('\\dfrac{2}{3}') },
    'ds-ex2-a': { html: 'Shoah' },
    'ds-ex3-a': { options: [1] },
    'ds-ex5-a': { options: [0] },
    'ds-ex5-b': { options: [1] },
    'ds-ex5-c': { options: [1] },
  },
};

export const ADULT_KEY_HTML = `${KEY_HTML}<div class="box astuce pour-le-parent"><div class="box-title">Pour le parent</div><p>Si votre enfant hésite sur l’exercice 3, demandez-lui de remplacer « semble » par « est ».</p></div>`;

// Au corrigé, le dernier essai : les corrections commencées sont abandonnées, le retour de
// l'IA reste sous la rédaction à revoir
export const KEY_RESULT: Result = {
  ...CORRECTED.result,
  marks: { ...CORRECTED.result.marks, 'ds-ex4-a': false },
  feedback: { 'ds-ex4-a': 'Ta réponse parle des soldats, mais pas de ce qu’ils vivent au front.' },
  editable: [],
  canRetry: false,
};

export const STUDY_SESSION: StudySession = {
  id: 0,
  kind: 'new',
  step: 'result',
  chapter: M02,
  stars: 0,
  lessonHtml: '<p>Fiche de cours</p>',
  reminderHtml: null,
  worksheet: CORRECTED.worksheet,
  result: CORRECTED.result,
  summary: null,
};

// Une fiche de cours : les six encadrés des PDF, et une explication « 5 ans »
export const LESSON_HTML = `
<h1>1. Les nombres relatifs</h1>
<div class="box definition" data-box="1"><div class="box-title">Définition</div><p>Deux nombres sont opposés si leur somme vaut 0.</p></div>
<div class="explication" hidden><div class="niveau" data-niveau="1"><p>−3 et 3 s’annulent : monter de 3 marches puis en descendre 3, c’est revenir où l’on était.</p></div></div>
<div class="box methode" data-box="2"><div class="box-title">Méthode</div><p>Pour simplifier une fraction, on divise le numérateur et le dénominateur par le même nombre.</p></div>
<div class="box piege" data-box="3"><div class="box-title">Piège</div><p>−3² = −9, mais (−3)² = 9.</p></div>
<div class="box exemple" data-box="4"><div class="box-title">Exemple</div><p>12/18 = 2/3 en divisant par 6.</p></div>
<div class="box astuce" data-box="5"><div class="box-title">Astuce</div><p>Moins par moins, ça fait plus.</p></div>
<div class="box retenir" data-box="6"><div class="box-title">À retenir</div><p>Les priorités : parenthèses, puissances, × et ÷, puis + et −.</p></div>
`;

// Le ton : ce qu'on écrit, ce qu'on évite
export const TONE: [write: string, avoid: string][] = [
  ['À revoir', 'Faux, erreur'],
  ['L’étoile t’attend.', 'Tu as échoué.'],
  ['Environ 20 min, à ton rythme.', 'Il te reste 4 min !'],
  ['Lancer la séance', 'Jouer'],
  ['Encore 2 séances', 'Plus que 39 jours !'],
  ['Cette semaine : 6 séances sur 10', 'Palier 6 · 2 séances sur 3'],
  ['Deux cartes, une par séance', 'Séance 1 sur 2 aujourd’hui'],
  [
    'Choisir le film du soir, dans 7 séances',
    'Prochain coffre ! Prochaine récompense : Cadre flamme',
  ],
  ['Tu peux encore manquer un jour cette semaine.', 'Il te reste 1 nitro.'],
  ['La feuille reviendra dans deux jours.', 'Tu dois refaire la feuille.'],
  ['Divise le haut et le bas par le même nombre.', 'La réponse était 2/3.'],
];
