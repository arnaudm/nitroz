import fs from 'node:fs';

import { parseHTML } from 'linkedom';

import { renderFiche, renderInline } from './render';
import type { Question } from './worksheet';

// La feuille corrigée (US-48) : la feuille elle-même, avec sous chaque exercice son
// explication, lue dans le corrigé, et à part la réponse attendue de chaque question.
// Jamais les autres formes, les options, une cible, « Accepté », « À revoir » ni le bloc
// de correction ; « Attendu » d'une zone, pour l'adulte seulement.

// Un champ : sa première forme, en HTML (une formule rendue). Un choix : ses bonnes options.
// Une zone, pour l'adulte : son « Attendu », en HTML.
export interface ExpectedAnswer {
  html?: string;
  options?: number[];
  attendu?: string;
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Une forme écrite : en formule si elle en porte une, telle qu'écrite sinon
const shownForm = (form: string) => (form.includes('$') ? renderInline(form) : escapeHtml(form));

// La réponse attendue d'une question, telle que la feuille corrigée la montre ; null pour
// une question sans entrée dans le corrigé, ou pour une zone sur la feuille de l'élève
export const expectedOf = (
  q: Question,
  { forStudent }: { forStudent: boolean },
): ExpectedAnswer | null => {
  if (!q.entry) {
    return null;
  }
  if (q.kind === 'check') {
    return q.correct?.length ? { options: q.correct } : null;
  }
  if (q.kind !== 'text') {
    const attendu = q.entry.criteria
      .filter((c) => c.kind === 'Attendu')
      .map((c) => c.text)
      .join(' ');
    return !forStudent && attendu ? { attendu: renderInline(attendu) } : null;
  }
  const shown =
    q.format === 'liste'
      ? (q.listItems ?? []).map((forms) => forms[0]).join(' ; ')
      : q.expected?.[0];
  return shown ? { html: shownForm(shown) } : null;
};

export const expectedAnswers = (questions: Question[], options: { forStudent: boolean }) =>
  Object.fromEntries(
    questions.flatMap((q) => {
      const expected = expectedOf(q, options);
      return expected ? [[q.ref, expected]] : [];
    }),
  ) as Record<string, ExpectedAnswer>;

interface KeyParts {
  intro: string;
  // l'explication de chaque exercice, par numéro
  explanations: Map<number, string>;
  frequentErrors: string[];
  parentNotes: string[];
}

// La partie « # Feuille N » du corrigé, rendue, découpée : sans ses blocs de correction
const keyPartsOf = (
  keyFile: string,
  worksheet: number,
  imageUrl: (name: string) => string,
): KeyParts | null => {
  const part = renderFiche(keyFile, imageUrl)
    .split(/(?=<h1[^>]*>)/)
    .find((p) => new RegExp(`^<h1[^>]*>\\s*Feuille ${worksheet}\\b`).test(p));
  if (!part) {
    return null;
  }
  const { document } = parseHTML(
    `<!doctype html><html><body><div id="k">${part.replace(/^<h1[^>]*>[\s\S]*?<\/h1>\s*/, '')}</div></body></html>`,
  );
  const root = document.getElementById('k')!;
  const boxes = (selector: string) =>
    [...root.querySelectorAll(selector)].map((box) => {
      box.remove();
      return box.outerHTML;
    });
  const parts: KeyParts = {
    intro: '',
    explanations: new Map(),
    frequentErrors: boxes('.erreurs-frequentes'),
    parentNotes: boxes('.pour-le-parent'),
  };
  let exercise = 0;
  let html = '';
  const close = () => {
    if (exercise === 0) {
      parts.intro = html.trim();
    } else {
      parts.explanations.set(exercise, html.trim());
    }
    html = '';
  };
  for (const el of root.children) {
    const n = el.tagName === 'H2' ? /^Exercice (\d+)\b/.exec(el.textContent?.trim() ?? '') : null;
    if (n) {
      close();
      exercise = Number(n[1]);
      continue;
    }
    html += el.outerHTML;
  }
  close();
  return parts;
};

// La feuille en formulaire, corrigée : le texte d'introduction en tête, l'explication de
// chaque exercice sous lui, « Erreurs fréquentes à surveiller » en fin de feuille, puis,
// pour l'adulte seulement, les encadrés « Pour le parent »
export const correctedSheetHtml = (
  formHtml: string,
  keyFile: string,
  worksheet: number,
  imageUrl: (name: string) => string,
  { forStudent }: { forStudent: boolean },
): string | null => {
  if (!fs.existsSync(keyFile)) {
    return null;
  }
  const parts = keyPartsOf(keyFile, worksheet, imageUrl);
  if (!parts) {
    return null;
  }
  const { document } = parseHTML(
    `<!doctype html><html><body><div id="f">${formHtml}</div></body></html>`,
  );
  const root = document.getElementById('f')!;
  const topLevel = (el: Element) => {
    let at = el;
    while (at.parentElement && at.parentElement !== root) {
      at = at.parentElement;
    }
    return at;
  };
  const headings = [...root.querySelectorAll('h2')];
  headings.forEach((_, i) => {
    const explanation = parts.explanations.get(i + 1);
    if (!explanation) {
      return;
    }
    const box = document.createElement('div');
    box.className = 'box methode corrige-exercice';
    box.innerHTML = `<h3 class="box-title">Corrigé de l’exercice ${i + 1}</h3>${explanation}`;
    const next = headings[i + 1];
    if (next) {
      root.insertBefore(box, topLevel(next));
    } else {
      root.append(box);
    }
  });
  const intro = parts.intro ? `<div class="corrige-intro">${parts.intro}</div>` : '';
  const end = [...parts.frequentErrors, ...(forStudent ? [] : parts.parentNotes)].join('');
  return `${intro}${root.innerHTML}${end}`;
};
