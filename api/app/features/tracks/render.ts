import fs from 'node:fs';
import path from 'node:path';

import katex from 'katex';
import MarkdownIt from 'markdown-it';
import container from 'markdown-it-container';
import texmath from 'markdown-it-texmath';

// Le rendu HTML d'une fiche : encadrés colorés, formules KaTeX, figures, et les marques
// des questions. Une seule grammaire pour le site et pour les PDF (scripts/lib/fiches.mjs
// l'importe, en mode impression).

const BOXES: Record<string, string> = {
  definition: 'Définition',
  methode: 'Méthode',
  piege: 'Piège',
  exemple: 'Exemple',
  retenir: 'À retenir',
  astuce: 'Astuce',
};

const md = new MarkdownIt({ html: true });
md.use(texmath, { engine: katex, delimiters: 'dollars' });
for (const [name, label] of Object.entries(BOXES)) {
  md.use(container, name, {
    // chaque encadré porte son rang dans la fiche (data-box), qui le désigne : M01-c3
    render(
      tokens: { nesting: number; info: string }[],
      idx: number,
      _options: unknown,
      env: { boxes?: number },
    ) {
      const t = tokens[idx];
      if (t.nesting !== 1) {
        return '</div>\n';
      }
      env.boxes = (env.boxes ?? 0) + 1;
      const custom = t.info.trim().slice(name.length).trim();
      return `<div class="box ${name}" data-box="${env.boxes}"><div class="box-title">${md.renderInline(custom || label)}</div>\n`;
    },
  });
}
// ::: explication … [plus simple] … ::: : l'explication d'un encadré, en un ou deux
// niveaux, cachée ; le site l'ouvre sous l'encadré qui la précède
md.use(container, 'explication', {
  render(tokens: { nesting: number }[], idx: number) {
    return tokens[idx].nesting === 1
      ? '<div class="explication" hidden><div class="niveau" data-niveau="1">\n'
      : '</div></div>\n';
  },
});
// ::: indice … [plus simple] … ::: : l'indice d'un exercice, en un ou deux niveaux ; la
// mise en formulaire le retire de la feuille et le garde pour la correction.
// ::: indice ex1-c : l'indice de la seule question ex1-c (US-52)
md.use(container, 'indice', {
  render(tokens: { nesting: number; info: string }[], idx: number) {
    const id = /^indice\s+(ex\d+-[a-z]+)\s*$/.exec(tokens[idx].info.trim())?.[1];
    return tokens[idx].nesting === 1
      ? `<div class="indice-exercice"${id ? ` data-for="${id}"` : ''} hidden><div class="niveau" data-niveau="1">\n`
      : '</div></div>\n';
  },
});
// Les encadrés du corrigé reconnus par leur marque (US-52), plus par leur titre
for (const [name, kind, title] of [
  ['pour-le-parent', 'astuce', 'Pour le parent'],
  ['erreurs-frequentes', 'piege', 'Erreurs fréquentes à surveiller'],
] as const) {
  md.use(container, name, {
    render(tokens: { nesting: number }[], idx: number) {
      return tokens[idx].nesting === 1
        ? `<div class="box ${kind} ${name}"><div class="box-title">${title}</div>\n`
        : '</div>\n';
    },
  });
}
// ::::colonnes … [colonne] … :::: : deux colonnes
md.use(container, 'colonnes', {
  render(tokens: { nesting: number }[], idx: number) {
    return tokens[idx].nesting === 1 ? '<div class="colonnes"><div>\n' : '</div></div>\n';
  },
});

// Espaces insécables de la typographie française, hors formules et balises
const nonBreaking = (text: string) =>
  text
    .split(/(\$\$?[^$]*\$\$?|<[^>]+>)/)
    .map((part, i) =>
      i % 2
        ? part
        : part
            .replace(/ ([?!;:»])/g, '\u00a0$1')
            .replace(/« /g, '«\u00a0')
            .replace(/(\d) (?=[^\s|*_])/g, '$1\u00a0'),
    )
    .join('');

// [exemple=E] : l'exemple d'un exercice, rempli, qui n'est pas une question
const EXAMPLE_MARK = /\[exemple=([^\]]*)\]/g;

// Les marques d'une question (docs/03-specs/format-exercices.md) : [format identifiant],
// puis la taille d'un champ ou le nombre de lignes d'une zone, et « formule ». Elles ne
// portent aucune réponse : le corrigé les donne.
export const QUESTION_ID = 'ex\\d+-[a-z]+';
// un champ : sa taille hors tableau, puis « formule » pour les exposants et les indices
const DECLARED_FIELD = new RegExp(
  `\\[(nombre|fraction|expression|texte|liste) (${QUESTION_ID})(?: (court|moyen|long))?( formule)?\\]`,
  'g',
);
const DECLARED_CHOICE = new RegExp(`\\[(choix|choix-multiple) (${QUESTION_ID})\\]`, 'g');
const DECLARED_ZONE = new RegExp(
  `^\\[(calcul|rédaction) (${QUESTION_ID}) (\\d+) lignes?( formule)?\\]$`,
  'gm',
);
const DECLARED_CELL_ZONE = new RegExp(
  `\\[(rédaction) (${QUESTION_ID}) (\\d+) lignes?( formule)?\\]`,
  'g',
);

// une zone ; le PDF n'en imprime que le cadre ou les lignes
const declaredZone = (format: string, id: string, n: string, formula: string, print: boolean) => {
  const mark = print
    ? ''
    : ` data-mark="${format}" data-id="${id}"${formula ? ' data-formula=""' : ''}`;
  return format === 'calcul'
    ? `<div class="cadre" style="--n:${n}"${mark}></div>`
    : `<div class="lignes"${mark}>${'<div></div>'.repeat(Number(n))}</div>`;
};

// Le bloc de correction d'un corrigé : ce qui sert à corriger, jamais affiché ni imprimé
export const CORRECTION_BLOCK = /^::: correction\n[\s\S]*?\n:::$/gm;

export interface RenderOptions {
  // pour les PDF : ni marque, ni indice, ni explication
  print?: boolean;
}

// Ce que le PDF imprime d'une feuille : ○ de la largeur de ☐
const forPrint = (body: string) =>
  body
    .replace(/^::: (?:explication|indice)(?: [^\n]*)?\n[\s\S]*?\n:::$/gm, '')
    .replace(/○/g, '<span class="rond"><span>○</span></span>');

// Une ligne de Markdown en HTML, formules comprises : le titre d'un exercice
export const renderInline = (markdown: string) => md.renderInline(nonBreaking(markdown));

// imageUrl(nom) : l'adresse d'une image du dossier figures/ du chapitre
export const renderFiche = (
  file: string,
  imageUrl: (name: string) => string,
  { print = false }: RenderOptions = {},
) => {
  const raw = fs.readFileSync(file, 'utf8');
  const source = raw.replace(/^---\n[\s\S]*?\n---\n/, '').replace(CORRECTION_BLOCK, '');
  const figures = path.join(path.dirname(file), 'figures');
  // avant les figures : le texte d'un SVG peut porter un ○
  const body = print ? forPrint(source) : source;
  const html = body
    // [figure nom largeur] : SVG du chapitre, inséré tel quel
    .replace(/^\[figure ([\w-]+)(?: (\S+))?\]$/gm, (_, name: string, width?: string) => {
      const svg = fs.readFileSync(path.join(figures, `${name}.svg`), 'utf8');
      return `<div class="figure" style="width:${width ?? '100%'}">${svg.replace(/\n\s*/g, ' ')}</div>`;
    })
    // [image fichier.jpg largeur] : image servie par l'API
    .replace(/^\[image ([\w.-]+)(?: (\S+))?\]$/gm, (_, name: string, width?: string) => {
      return `<div class="figure image" style="width:${width ?? '100%'}"><img src="${imageUrl(name)}" alt=""></div>`;
    })
    .replace(/^\[colonne\]$/gm, '</div><div>')
    .replace(/^\[plus simple\]$/gm, '\n</div><div class="niveau" data-niveau="2">\n')
    .replace(/^\[saut\]$/gm, '<div class="saut"></div>')
    .replace(DECLARED_ZONE, (_, format: string, id: string, n: string, formula = '') =>
      declaredZone(format, id, n, formula, print),
    )
    .replace(/^\|.*$/gm, (row) =>
      row.replace(DECLARED_CELL_ZONE, (_, format: string, id: string, n: string, formula = '') =>
        declaredZone(format, id, n, formula, print),
      ),
    )
    // le PDF imprime un trait de la longueur de la taille, ou de sa colonne dans un tableau
    .replace(DECLARED_FIELD, (_, format: string, id: string, size = '', formula = '') =>
      print
        ? `<span class="trou ${format}${size ? ` ${size}` : ''}"></span>`
        : `<span class="trou" data-mark="${format}" data-id="${id}"${size ? ` data-size="${size}"` : ''}${formula ? ' data-formula=""' : ''}></span>`,
    )
    // un groupe de choix : la marque ouvre le groupe, le PDF n'imprime que les ronds
    .replace(DECLARED_CHOICE, (_, format: string, id: string) =>
      print ? '' : `<span class="choix" data-mark="${format}" data-id="${id}"></span>`,
    )
    .replace(EXAMPLE_MARK, (_, value: string) =>
      print
        ? `<span class="trou exemple">${value}</span>`
        : `<span class="exemple"><span class="sr-only">Exemple : </span><span class="valeur">${value}</span></span>`,
    );
  return md.render(nonBreaking(html), {});
};
