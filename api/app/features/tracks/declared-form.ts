import { parseHTML } from 'linkedom';

import { choicesOf, entriesOf, formsOf, itemsOf } from './answer-key';
import type { DeclaredFormat, KeySheet } from './answer-key';
import { cellLabel, fieldLabel, latexToText, markBoxes, shorten, text } from './worksheet';
import type { FieldSize, Question, WorksheetForm } from './worksheet';

// Une feuille au format de US-52 (docs/03-specs/format-exercices.md) devient un formulaire :
// chaque marque [format identifiant] est une question, au format et à l'identifiant
// qu'elle déclare. La fiche ne porte aucune réponse : celles-ci viennent de l'entrée du
// corrigé de même identifiant, et ne quittent jamais le serveur.

// Ce qui fait échouer la lecture (vérification 11), relevé au passage
export interface FormProblem {
  // une case sans marque, du mauvais symbole ; un groupe de moins de deux options, deux
  // options au même nom ; un identifiant en double
  kind: 'orphan' | 'symbol' | 'options' | 'names' | 'duplicate';
  id?: string;
  detail: string;
}

export interface DeclaredForm {
  form: WorksheetForm;
  problems: FormProblem[];
  // l'exercice de chaque indice de question, par identifiant (vérification 14)
  hintExercises: Map<string, number>;
}

// Un nom d'option, ou un nom écrit dans le corrigé, comparable : les formules en texte,
// sans l'emphase du Markdown, les espaces réduites
export const optionKey = (name: string) =>
  name
    .replace(/\$([^$]+)\$/g, (_, latex: string) => latexToText(latex))
    .replace(/\*\*|__|\*/g, '')
    .replace(/\s+/g, ' ')
    .trim();

// Ce qui arrête le nom d'une option : une autre case, une marque, un retour à la ligne
const STOP = '.coche, .choix, [data-mark], [data-q], br';

type Token = string | Element;

// Le texte d'un bloc, morceau par morceau, coupé à chaque case ou marque
const tokensOf = (node: Node, out: Token[] = []) => {
  for (const child of node.childNodes) {
    if (child.nodeType === 3) {
      out.push(child.nodeValue ?? '');
    } else if (child.nodeType === 1) {
      const el = child as Element;
      if (el.matches(STOP)) {
        out.push(el);
      } else if (el.classList.contains('katex')) {
        out.push(latexToText(el.querySelector('annotation')?.textContent ?? ''));
      } else {
        tokensOf(el, out);
      }
    }
  }
  return out;
};

// Le nom d'une option : le texte qui suit la case jusqu'à la case suivante, la marque
// suivante, le \ de fin de ligne ou la fin du bloc (de la cellule dans un tableau), sans
// les espaces et la ponctuation qui l'entourent ; seule dans sa cellule, l'en-tête de sa
// colonne
const optionName = (box: Element, block: Element) => {
  const td = box.closest('td');
  const name = followingText(box, td ?? block);
  if (!name && td && block.tagName === 'TR') {
    const column = [...td.parentElement!.children].indexOf(td);
    return text(td.closest('table')?.querySelectorAll('thead th')[column]);
  }
  return name;
};

const followingText = (box: Element, block: Element) => {
  const tokens = tokensOf(block);
  let name = '';
  for (let i = tokens.indexOf(box) + 1; i < tokens.length; i++) {
    const token = tokens[i];
    if (typeof token !== 'string') {
      break;
    }
    name += token;
  }
  return name
    .replace(/\s+/g, ' ')
    .replace(/^[\s.,;:]+|[\s.,;:]+$/g, '')
    .trim();
};

// Le bloc d'une case ou d'une marque : sa ligne de tableau, son élément de liste, son paragraphe
const blockOf = (el: Element) => el.closest('tr, li, p') ?? el.parentElement!;

const zoneLines = (el: Element) =>
  el.classList.contains('cadre')
    ? Number.parseInt((el.getAttribute('style') ?? '').match(/--n:\s*(\d+)/)?.[1] ?? '', 10) || 3
    : el.children.length;

export const toDeclaredForm = (
  html: string,
  chapter: string,
  worksheet: number,
  key: KeySheet | null,
): DeclaredForm => {
  const { document } = parseHTML(
    `<!doctype html><html><body><div id="f">${html}</div></body></html>`,
  );
  const root = document.getElementById('f')!;
  markBoxes(document, root);

  const questions: Question[] = [];
  const problems: FormProblem[] = [];
  const hints: Record<number, string[]> = {};
  const questionHints: Record<string, string[]> = {};
  const hintExercises = new Map<string, number>();
  const refOf = (id: string) => `${chapter}-f${worksheet}-${id}`;
  let exercise = 0;
  let rank = 0;
  // legacy : le libellé d'avant les libellés précis (lot 2 de US-52), que des réponses
  // d'un essai en cours gardent encore
  const add = (
    q: Omit<Question, 'ref' | 'exercise' | 'previousLabel'> & { id: string; legacy: string },
  ) => {
    const { id, legacy, ...rest } = q;
    rank++;
    const label = shorten(q.label) || `Question ${rank}`;
    const previous = shorten(legacy) || `Question ${rank}`;
    const question: Question = {
      ...rest,
      ref: refOf(id),
      exercise,
      label,
      ...(previous === label ? {} : { previousLabel: previous }),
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
  // le groupe de choix ouvert dans chaque bloc : ses options suivent sa marque
  const open = new Map<Element, Question>();

  for (const el of root.querySelectorAll('h2, .indice-exercice, [data-mark], .coche')) {
    if (!root.contains(el)) {
      continue;
    }
    if (el.tagName === 'H2') {
      exercise++;
      rank = 0;
      continue;
    }
    if (el.classList.contains('indice-exercice')) {
      const levels = [...el.querySelectorAll('.niveau')].map((n) => text(n)).filter(Boolean);
      const id = el.getAttribute('data-for');
      if (id) {
        questionHints[refOf(id)] = levels;
        hintExercises.set(id, exercise);
      } else {
        hints[exercise] = levels;
      }
      el.remove();
      continue;
    }
    const format = el.getAttribute('data-mark') as DeclaredFormat | null;
    const id = el.getAttribute('data-id') ?? '';
    if (el.classList.contains('coche')) {
      const block = blockOf(el);
      const group = open.get(block);
      const single = el.hasAttribute('data-single');
      if (!group) {
        problems.push({
          kind: 'orphan',
          detail: `${single ? '○' : '☐'} sans marque de choix avant lui`,
        });
        el.remove();
        continue;
      }
      if (single !== group.single) {
        problems.push({
          kind: 'symbol',
          id: group.ref.replace(/^.*-f\d-/, ''),
          detail: single ? '○ dans un choix multiple' : '☐ dans un choix unique',
        });
      }
      group.optionNames!.push(optionName(el, block));
      el.replaceWith(slot('span', group, group.options!));
      group.options! += 1;
      continue;
    }
    if (format === 'choix' || format === 'choix-multiple') {
      const block = blockOf(el);
      const q = add({
        id,
        kind: 'check',
        format,
        required: true,
        options: 0,
        optionNames: [],
        ...(format === 'choix' ? { single: true } : {}),
        label: block.tagName === 'TR' ? text(block.children[0]) : text(block),
        legacy: block.tagName === 'TR' ? text(block.children[0], true) : text(block, true),
      });
      open.set(block, q);
      el.remove();
      continue;
    }
    if (format === 'calcul' || format === 'rédaction') {
      const declared = zoneLines(el);
      const lines = Math.max(2, declared);
      const formula = {
        ...(el.hasAttribute('data-formula') ? { formula: true } : {}),
        ...(declared < lines ? { declaredLines: declared } : {}),
      };
      const cell = el.closest('td');
      const q = cell
        ? add({
            id,
            kind: 'writing',
            format,
            required: false,
            lines,
            ...formula,
            label: text(cell.parentElement!.children[0]),
            legacy: text(cell.parentElement!.children[0], true),
            rowCorrection: { outOfScore: false },
          })
        : add({
            id,
            kind: format === 'calcul' ? 'calc' : 'writing',
            format,
            required: true,
            lines,
            ...formula,
            label: text(el.previousElementSibling),
            legacy: text(el.previousElementSibling, true),
          });
      el.replaceWith(slot('div', q));
      continue;
    }
    if (format) {
      // un champ : il ferme le groupe de choix de son bloc
      const td = el.closest('td');
      const block = el.closest('li, p');
      open.delete(blockOf(el));
      const q = add({
        id,
        kind: 'text',
        format,
        required: true,
        label: td ? cellLabel(td) : block ? fieldLabel(block, el) : '',
        legacy: td ? cellLabel(td, true) : text(block, true),
        math: format === 'expression',
        ...(el.hasAttribute('data-size')
          ? { size: el.getAttribute('data-size') as FieldSize }
          : {}),
        ...(el.hasAttribute('data-formula') ? { formula: true } : {}),
      });
      el.replaceWith(slot('span', q));
    }
  }

  const seen = new Set<string>();
  for (const q of questions) {
    if (seen.has(q.ref)) {
      problems.push({
        kind: 'duplicate',
        id: q.ref.replace(/^.*-f\d-/, ''),
        detail: 'identifiant en double',
      });
    }
    seen.add(q.ref);
    if (q.kind === 'check') {
      if ((q.options ?? 0) < 2) {
        problems.push({
          kind: 'options',
          id: q.ref.replace(/^.*-f\d-/, ''),
          detail: 'groupe de choix de moins de deux options',
        });
      }
      const names = (q.optionNames ?? []).map(optionKey);
      const twice = names.find((n, i) => names.indexOf(n) !== i);
      if (twice !== undefined) {
        problems.push({
          kind: 'names',
          id: q.ref.replace(/^.*-f\d-/, ''),
          detail: `deux options au même nom (« ${twice} »)`,
        });
      }
    }
  }
  attachEntries(questions, key);
  return {
    form: { html: root.innerHTML, questions, hints, questionHints, calculator: null },
    problems,
    hintExercises,
  };
};

// Ce que le corrigé dit de chaque question, gardé sur le serveur : ses formes, ses
// éléments, ses bonnes options, sa cible
const attachEntries = (questions: Question[], key: KeySheet | null) => {
  const entries = entriesOf(key);
  for (const q of questions) {
    const entry = entries.get(q.ref.replace(/^.*-f\d-/, ''));
    // une entrée dans la partie d'un autre exercice ne corrige pas la question
    if (!entry || entry.exercise !== q.exercise || !q.format) {
      continue;
    }
    q.entry = entry;
    if (q.format === 'liste') {
      q.listItems = itemsOf(entry);
      q.expected = q.listItems.flat();
    } else if (q.kind === 'text') {
      q.expected = formsOf(entry);
    } else if (q.kind === 'check') {
      const names = (q.optionNames ?? []).map(optionKey);
      q.correct = choicesOf(entry, q.format)
        .map((name) => names.indexOf(optionKey(name)))
        .filter((i) => i >= 0)
        .toSorted((a, b) => a - b);
    } else if (q.format === 'calcul' && entry.target !== undefined) {
      q.target = `$${entry.target}$`;
    } else if (q.rowCorrection) {
      q.rowCorrection = { outOfScore: entry.outOfScore === true };
    }
  }
};
