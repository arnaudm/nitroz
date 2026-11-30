import { parseHTML } from 'linkedom';

// Une feuille d'exercices devient un formulaire : chaque marque du Markdown
// ([...], [cadre N], [lignes N], ☐, cellule de tableau vide) est une question.
// Même découpage que la maquette (docs/02-maquettes, feuille()).

export type QuestionKind = 'text' | 'calc' | 'writing' | 'cell' | 'check';

export interface Question {
  // « M01-f1-ex2-c » : chapitre, feuille, exercice, rang du champ dans l'exercice
  ref: string;
  kind: QuestionKind;
  // une cellule de tableau peut rester vide
  required: boolean;
  // ce qui entoure le champ, pour l'historique et le parent
  label: string;
  // cases à cocher : leur nombre
  options?: number;
  // zones de calcul et de rédaction : leur hauteur en lignes
  lines?: number;
  // Réponses attendues, lues dans la feuille ; elles ne quittent jamais le serveur.
  // Un champ : ses formes acceptées. Des cases : les rangs des bonnes.
  expected?: string[];
  correct?: number[];
  // une réponse attendue en expression ($…$) : le champ devient un champ mathématique
  math?: boolean;
  // `=` : même écriture, à l'ordre près ; `~` : toute écriture égale
  match?: 'form' | 'value';
  // le mot écrit juste après le champ (« % », « cm³ », « et ») : une unité peut se recopier
  after?: string;
}

export interface WorksheetForm {
  // le HTML de la feuille, un emplacement [data-q] par champ ; aucune réponse attendue
  html: string;
  questions: Question[];
}

// La largeur d'un champ court, en caractères, d'après sa plus longue réponse attendue :
// par paliers, pour ne pas souffler la longueur exacte. Le champ grandit ensuite à la saisie.
const WIDTHS = [6, 10, 14, 20];

export const fieldWidth = (q: Question): number | undefined => {
  if (q.kind !== 'text' || !q.expected?.length) {
    return undefined;
  }
  // une expression se mesure à ce qui s'affiche : sans $, commandes ni accolades
  const longest = Math.max(
    ...q.expected.map((v) => v.replace(/^\$|\$$/g, '').replace(/\\[a-zA-Z]+|[{}\s]/g, '').length),
  );
  return WIDTHS.find((w) => longest <= w - 3) ?? WIDTHS.at(-1);
};

// a, b, … z, puis aa, ab…
const letter = (i: number): string =>
  i < 26 ? String.fromCharCode(97 + i) : letter(Math.floor(i / 26) - 1) + letter(i % 26);

const shorten = (s: string) => (s.length > 120 ? `${s.slice(0, 118)}…` : s);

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
};

// Un exposant de formule, lisible en texte : x², 10⁻³, sinon x^(…)
const superscript = (s: string) =>
  [...s].every((c) => c in SUPERSCRIPTS) ? [...s].map((c) => SUPERSCRIPTS[c]).join('') : `^(${s})`;

// Le texte lisible d'un élément, sans les formules en double ni les champs
const text = (el: Element | null | undefined) => {
  if (!el) {
    return '';
  }
  const copy = el.cloneNode(true) as Element;
  copy.querySelectorAll('.katex-mathml, .coche, .trou, [data-q]').forEach((x) => x.remove());
  copy.querySelectorAll('.msupsub').forEach((x) => {
    const exponent = (x.textContent ?? '').replace(/[\u200b\s]/g, '');
    x.textContent = exponent ? superscript(exponent) : '';
  });
  return (copy.textContent ?? '').replace(/\s+/g, ' ').trim();
};

// Le premier mot écrit après un champ, jusqu'à une espace, une ponctuation ou le champ
// suivant : l'unité de « [...=92] % », ou « et » dans « [...=12] et [...=5] »
const FIELD = '.trou, [data-q], .coche, .lignes, .cadre';
const wordAfter = (el: Element) => {
  let following = '';
  for (let n = el.nextSibling; n && following.length < 40; n = n.nextSibling) {
    if (n.nodeType === 3) {
      following += n.nodeValue ?? '';
    } else if (n.nodeType === 1) {
      const element = n as Element;
      if (element.matches(FIELD) || element.querySelector(FIELD)) {
        break;
      }
      following += text(element) || ' ';
    }
  }
  const word = /^[\s\u00a0\u202f]*([^\s\u00a0\u202f,;:.!?()[\]|]+)(\)?)/.exec(following);
  // « b) » : la question suivante, pas une unité
  return word && !word[2] ? word[1] : undefined;
};

// Une cellule se nomme par sa ligne et sa colonne : « maison · Classe »
const cellLabel = (td: Element) => {
  const tr = td.closest('tr')!;
  const th = td.closest('table')?.querySelectorAll('thead th')[[...tr.children].indexOf(td)];
  const own = text(td);
  return [tr.children[0] === td ? '' : text(tr.children[0]), text(th), own]
    .filter(Boolean)
    .join(' · ');
};

export const toForm = (html: string, chapter: string, worksheet: number): WorksheetForm => {
  const { document } = parseHTML(
    `<!doctype html><html><body><div id="f">${html}</div></body></html>`,
  );
  const root = document.getElementById('f')!;

  // Les ☐ deviennent des emplacements de case à cocher
  const walker = document.createTreeWalker(root, 4 /* NodeFilter.SHOW_TEXT */);
  const boxes: Text[] = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (/[☐□☑]/.test(n.nodeValue ?? '')) {
      boxes.push(n as Text);
    }
  }
  for (const node of boxes) {
    const frag = document.createDocumentFragment();
    for (const part of (node.nodeValue ?? '').split(/([☐□☑])/)) {
      if (part === '☐' || part === '□' || part === '☑') {
        const box = document.createElement('span');
        box.className = 'coche';
        if (part === '☑') {
          box.setAttribute('data-correct', '');
        }
        frag.append(box);
      } else if (part) {
        frag.append(document.createTextNode(part));
      }
    }
    node.replaceWith(frag);
  }

  const questions: Question[] = [];
  let exercise = 0;
  let rank = 0;
  const add = (q: Omit<Question, 'ref' | 'label'> & { label: string }) => {
    const question = {
      ...q,
      ref: `${chapter}-f${worksheet}-ex${exercise}-${letter(rank++)}`,
      label: shorten(q.label) || `Question ${rank}`,
    };
    questions.push(question);
    return question;
  };
  const slot = (tag: 'span' | 'div', q: Question, option?: number) => {
    const el = document.createElement(tag);
    el.setAttribute('data-q', q.ref);
    if (option !== undefined) {
      el.setAttribute('data-option', String(option));
    }
    return el;
  };

  const groups = new Map<Element, Question>();
  for (const el of root.querySelectorAll('h2, .trou, .lignes, .cadre, td, .coche')) {
    if (!root.contains(el)) {
      continue;
    }
    if (el.tagName === 'H2') {
      exercise++;
      rank = 0;
      continue;
    }
    if (el.tagName === 'TD') {
      // une cellule vide du corps du tableau ; le texte de sa ligne et de sa colonne la nomme
      if (
        !el.closest('tbody') ||
        el.textContent?.trim() ||
        el.querySelector('.coche, .trou, .lignes, .cadre')
      ) {
        continue;
      }
      const q = add({ kind: 'cell', required: false, label: cellLabel(el) });
      el.innerHTML = '';
      el.append(slot('span', q));
      continue;
    }
    if (el.classList.contains('coche')) {
      // les cases d'une même ligne, d'un même élément de liste ou paragraphe vont ensemble
      const group = el.closest('tr, li, p') ?? el.parentElement!;
      let q = groups.get(group);
      if (!q) {
        q = add({
          kind: 'check',
          required: true,
          options: 0,
          label: group.tagName === 'TR' ? text(group.children[0]) : text(group),
        });
        groups.set(group, q);
      }
      if (el.hasAttribute('data-correct')) {
        q.correct = [...(q.correct ?? []), q.options!];
      }
      el.replaceWith(slot('span', q, q.options!));
      q.options! += 1;
      continue;
    }
    if (el.classList.contains('trou')) {
      const expected = el
        .getAttribute('data-expected')
        ?.split('|')
        .map((v) => v.trim())
        .filter(Boolean);
      const math = !!expected?.some((v) => /^\$.+\$$/s.test(v));
      const after = wordAfter(el);
      const q = add({
        kind: 'text',
        required: true,
        label: el.closest('td') ? cellLabel(el.closest('td')!) : text(el.closest('li, p')),
        ...(expected ? { expected } : {}),
        ...(math
          ? { math, match: el.getAttribute('data-match') === 'value' ? 'value' : 'form' }
          : {}),
        ...(after ? { after } : {}),
      });
      el.replaceWith(slot('span', q));
      continue;
    }
    const calc = el.classList.contains('cadre');
    const lines = calc
      ? Number.parseInt((el.getAttribute('style') ?? '').match(/--n:\s*(\d+)/)?.[1] ?? '', 10) || 3
      : el.children.length;
    const q = add({
      kind: calc ? 'calc' : 'writing',
      required: true,
      lines: Math.max(2, lines),
      label: text(el.previousElementSibling),
    });
    el.replaceWith(slot('div', q));
  }

  return { html: root.innerHTML, questions };
};
