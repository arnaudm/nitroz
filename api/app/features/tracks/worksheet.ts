import type { DeclaredFormat, KeyEntry } from './answer-key';

// Ce qu'une feuille d'exercices devient pour le site : un formulaire, une question par
// marque (declared-form.ts) ; et la lecture du texte de la feuille, formules comprises,
// qui donne le libellé de chaque question.

export type QuestionKind = 'text' | 'calc' | 'writing' | 'check';

export type FieldSize = 'court' | 'moyen' | 'long';

export interface Question {
  // « M01-f1-ex2-c » : chapitre, feuille, puis l'identifiant écrit dans la marque
  ref: string;
  kind: QuestionKind;
  // la correction d'une ligne de tableau peut rester vide
  required: boolean;
  // ce qui entoure le champ, pour l'historique et le parent
  label: string;
  // le libellé d'avant les libellés précis (US-52), quand il diffère : une réponse qui le
  // porte reste celle de cette question
  previousLabel?: string;
  // cases à cocher : leur nombre
  options?: number;
  // ○ : un choix unique, une seule option se coche ; ☐ : un choix multiple
  single?: boolean;
  // zones de calcul et de rédaction : leur hauteur en lignes, deux au moins à l'écran ; le
  // PDF imprime le nombre déclaré dans la marque (US-49), quand il est plus petit
  lines?: number;
  declaredLines?: number;
  // Les réponses attendues, lues dans le corrigé ; elles ne quittent jamais le serveur.
  // Un champ : ses formes acceptées. Des cases : les rangs des bonnes.
  expected?: string[];
  correct?: number[];
  // [expression] : un champ mathématique
  math?: boolean;
  // [liste] : les formes acceptées de chaque élément ; expected les a toutes
  listItems?: string[][];
  // « ex2-a cible $…$ » : l'expression que calcule la zone, en LaTeX
  target?: string;
  // la correction d'une ligne de tableau ; hors note quand le corrigé le dit
  rowCorrection?: { outOfScore: boolean };
  // le format que déclare la marque, l'exercice du ## qui la contient, le nom de chaque
  // option d'un choix, et l'entrée du corrigé, qui ne quitte jamais le serveur
  format?: DeclaredFormat;
  // la taille d'un champ hors tableau, déclarée dans sa marque ; formule : la barre des
  // exposants et des indices
  size?: FieldSize;
  formula?: boolean;
  exercise?: number;
  optionNames?: string[];
  entry?: KeyEntry;
}

export interface WorksheetForm {
  // le HTML de la feuille, un emplacement [data-q] par champ ; aucune réponse attendue
  html: string;
  questions: Question[];
  // ::: indice d'un exercice : ses niveaux (1 puis 2), en texte ; jamais avant correction
  hints: Record<number, string[]>;
  // ::: indice ex1-c : l'indice d'une seule question, par référence (US-52)
  questionHints?: Record<string, string[]>;
  // calculatrice: oui | non dans l'en-tête ; null sans la clé
  calculator: boolean | null;
}

// Une case : ☐ (ou □) pour un choix multiple, ○ pour un choix unique ; ● et ☑, refusés
// par le test des fiches, se lisent comme les autres
const BOX = /[☐□☑○●]/;
const BOXES = /([☐□☑○●])/;

// L'exercice d'une question : celui du ## qui la contient, jamais le numéro écrit dans
// son identifiant, qui n'est qu'un nom
export const exerciseOf = (q: Pick<Question, 'exercise'>) => q.exercise ?? 0;

export const shorten = (s: string) => (s.length > 120 ? `${s.slice(0, 118)}…` : s);

const SUPERSCRIPTS: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '−': '⁻',
  '-': '⁻',
  '+': '⁺',
  n: 'ⁿ',
  '∘': '°',
};

const SUBSCRIPTS: Record<string, string> = {
  '0': '₀',
  '1': '₁',
  '2': '₂',
  '3': '₃',
  '4': '₄',
  '5': '₅',
  '6': '₆',
  '7': '₇',
  '8': '₈',
  '9': '₉',
  a: 'ₐ',
  e: 'ₑ',
  h: 'ₕ',
  i: 'ᵢ',
  k: 'ₖ',
  l: 'ₗ',
  m: 'ₘ',
  n: 'ₙ',
  o: 'ₒ',
  p: 'ₚ',
  r: 'ᵣ',
  s: 'ₛ',
  t: 'ₜ',
  u: 'ᵤ',
  v: 'ᵥ',
  x: 'ₓ',
};

const scripted = (s: string, map: Record<string, string>, mark: string) =>
  [...s].every((c) => c in map)
    ? [...s].map((c) => map[c]).join('')
    : `${mark}${s.length > 1 ? `(${s})` : s}`;

// Un exposant de formule, lisible en texte : x², 10⁻³, sinon x^(…)
const superscript = (s: string) => scripted(s, SUPERSCRIPTS, '^');

// Les commandes LaTeX qui s'écrivent d'un seul caractère
const SYMBOLS: Record<string, string> = {
  times: '×',
  div: '÷',
  ldots: '…',
  dots: '…',
  cdots: '…',
  cdot: '·',
  approx: '≈',
  le: '≤',
  leq: '≤',
  ge: '≥',
  geq: '≥',
  neq: '≠',
  pm: '±',
  in: '∈',
  parallel: '∥',
  perp: '⊥',
  rightarrow: '→',
  to: '→',
  longmapsto: '⟼',
  mapsto: '↦',
  Rightarrow: '⇒',
  circ: '∘',
  degree: '°',
  infty: '∞',
  ell: 'ℓ',
  pi: 'π',
  rho: 'ρ',
  alpha: 'α',
  beta: 'β',
  theta: 'θ',
  lambda: 'λ',
  mu: 'µ',
  Delta: 'Δ',
  Omega: 'Ω',
};
// Les commandes dont seul l'argument se lit : \text{cm}, \boxed{12}
const WRAPPERS = new Set([
  'text',
  'textrm',
  'textbf',
  'textit',
  'mathrm',
  'mathbf',
  'mathit',
  'mathcal',
  'operatorname',
  'boxed',
  'overline',
  'vec',
  'overrightarrow',
]);
const SPACES = new Set([',', ';', ':', ' ', 'quad', 'qquad']);

// L'argument d'une commande à partir de i : un groupe {…}, une commande ou un caractère
const readArgument = (s: string, i: number): [string, number] => {
  let at = i;
  while (s[at] === ' ') {
    at++;
  }
  if (s[at] === '{') {
    let depth = 0;
    for (let j = at; j < s.length; j++) {
      if (s[j] === '{') {
        depth++;
      } else if (s[j] === '}' && --depth === 0) {
        return [s.slice(at + 1, j), j + 1];
      }
    }
    return [s.slice(at + 1), s.length];
  }
  if (s[at] === '\\') {
    const command = /^\\([a-zA-Z]+|.)/.exec(s.slice(at))![0];
    return [command, at + command.length];
  }
  return [s[at] ?? '', at + 1];
};

// Un numérateur ou un radicande de plus d'un terme se lit entre parenthèses : (x+1)/2
const grouped = (s: string, exponents = true) =>
  (exponents ? /^[\p{L}\p{N},.⁻⁺°]+$/u : /^[\p{L}\d,.]+$/u).test(s) ? s : `(${s})`;

const fromLatex = (latex: string): string => {
  let out = '';
  let i = 0;
  while (i < latex.length) {
    const c = latex[i];
    if (c === '\\') {
      const command = /^\\([a-zA-Z]+|.)/.exec(latex.slice(i));
      const name = command?.[1] ?? '';
      i += command?.[0].length ?? 1;
      if (/^[dt]?frac$/.test(name)) {
        const [num, j] = readArgument(latex, i);
        const [den, k] = readArgument(latex, j);
        i = k;
        out += `${grouped(fromLatex(num))}/${grouped(fromLatex(den))}`;
      } else if (name === 'sqrt') {
        const [arg, j] = readArgument(latex, i);
        i = j;
        out += `√${grouped(fromLatex(arg), false)}`;
      } else if (name === 'widehat' || name === 'hat') {
        const [arg, j] = readArgument(latex, i);
        i = j;
        out += `∠${fromLatex(arg)}`;
      } else if (name.startsWith('text')) {
        const [arg, j] = readArgument(latex, i);
        i = j;
        out += arg;
      } else if (WRAPPERS.has(name)) {
        const [arg, j] = readArgument(latex, i);
        i = j;
        out += fromLatex(arg);
      } else if (name in SYMBOLS) {
        out += SYMBOLS[name];
      } else if (SPACES.has(name)) {
        out += ' ';
      } else if (name !== '!' && name !== 'left' && name !== 'right' && name !== 'displaystyle') {
        // \% \{ : le caractère ; \cos x : le nom de la fonction, séparé de ce qui suit
        out += name;
        if (name.length > 1 && /^\s*[\p{L}\p{N}]/u.test(latex.slice(i))) {
          out += ' ';
        }
      }
    } else if (c === '^' || c === '_') {
      const [arg, j] = readArgument(latex, i + 1);
      i = j;
      const inner = fromLatex(arg);
      out += c === '^' ? superscript(inner) : scripted(inner, SUBSCRIPTS, '_');
    } else if (c === '{') {
      // {,} : la virgule décimale
      const [arg, j] = readArgument(latex, i);
      i = j;
      out += fromLatex(arg);
    } else if (c === '-') {
      out += '−';
      i++;
    } else if (c === '~') {
      out += ' ';
      i++;
    } else if (/\s/.test(c)) {
      // comme à l'écran, la formule se lit sans les espaces de sa source
      i++;
    } else {
      out += c;
      i++;
    }
  }
  return out;
};

// Une formule LaTeX en texte lisible : « 2/3+1/6= », « √(x+1) », « 3,5×10³ »
export const latexToText = (latex: string) => fromLatex(latex).replace(/\s+/g, ' ').trim();

// Ce que le site appelait avant les libellés précis (US-52) : le texte rendu par KaTeX
const legacyFormulas = (copy: Element) => {
  copy.querySelectorAll('.katex-mathml').forEach((x) => x.remove());
  copy.querySelectorAll('.msupsub').forEach((x) => {
    const exponent = (x.textContent ?? '').replace(/[\u200b\s]/g, '');
    x.textContent = exponent ? superscript(exponent) : '';
  });
};

// Chaque formule remplacée par son texte, lu dans sa source LaTeX
const readableFormulas = (copy: Element) => {
  copy.querySelectorAll('.katex').forEach((x) => {
    const source = x.querySelector('annotation')?.textContent;
    if (typeof source === 'string') {
      x.replaceWith(copy.ownerDocument.createTextNode(latexToText(source)));
    }
  });
  // sans sa source : le texte rendu
  legacyFormulas(copy);
};

const FIELDS = '.coche, .trou, [data-q]';
// un champ, dans le texte d'un bloc lu par parties (fieldParts)
const FIELD_MARK = '\u0000';

const readable = (el: Element, options: { legacy?: boolean; fields?: boolean } = {}) => {
  // dans un conteneur : l'élément lui-même peut être une formule
  const copy = el.ownerDocument.createElement('div');
  copy.append(el.cloneNode(true));
  if (options.legacy) {
    legacyFormulas(copy);
  } else {
    readableFormulas(copy);
  }
  copy.querySelectorAll(FIELDS).forEach((x) => {
    if (options.fields) {
      x.replaceWith(copy.ownerDocument.createTextNode(FIELD_MARK));
    } else {
      x.remove();
    }
  });
  return copy.textContent ?? '';
};

// Le texte lisible d'un élément, formules comprises, sans les champs
export const text = (el: Element | null | undefined, legacy = false) =>
  el ? readable(el, { legacy }).replace(/\s+/g, ' ').trim() : '';

// Le texte d'un bloc entre ses champs : parts[0] avant le premier, parts[k] avant le k+1-ième
const fieldParts = (block: Element) =>
  readable(block, { fields: true })
    .split(FIELD_MARK)
    .map((part) => part.replace(/\s+/g, ' ').trim());

// Le libellé précis d'un champ dans un paragraphe ou un élément de liste : le début du
// bloc jusqu'au premier champ, puis le texte qui le sépare du champ précédent
export const fieldLabel = (block: Element, field: Element) => {
  const index = [...block.querySelectorAll(FIELDS)].indexOf(field);
  const parts = fieldParts(block);
  return index <= 0 ? parts[0] : [parts[0], parts[index]].filter(Boolean).join(' … · ');
};

// Une cellule se nomme par sa ligne et sa colonne : « maison · Classe »
export const cellLabel = (td: Element, legacy = false) => {
  const tr = td.closest('tr')!;
  const th = td.closest('table')?.querySelectorAll('thead th')[[...tr.children].indexOf(td)];
  const own = text(td, legacy);
  return [tr.children[0] === td ? '' : text(tr.children[0], legacy), text(th, legacy), own]
    .filter(Boolean)
    .join(' · ');
};

// Les ☐ et les ○ deviennent des emplacements de case (span.coche) ; le texte d'une figure
// n'en a pas. ○ et ● portent data-single.
export const markBoxes = (document: Document, root: Element) => {
  const walker = document.createTreeWalker(root, 4 /* NodeFilter.SHOW_TEXT */);
  const boxes: Text[] = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (BOX.test(n.nodeValue ?? '') && !n.parentElement?.closest('svg')) {
      boxes.push(n as Text);
    }
  }
  for (const node of boxes) {
    const frag = document.createDocumentFragment();
    for (const part of (node.nodeValue ?? '').split(BOXES)) {
      if (BOX.test(part)) {
        const box = document.createElement('span');
        box.className = 'coche';
        if (part === '○' || part === '●') {
          box.setAttribute('data-single', '');
        }
        frag.append(box);
      } else if (part) {
        frag.append(document.createTextNode(part));
      }
    }
    node.replaceWith(frag);
  }
};
