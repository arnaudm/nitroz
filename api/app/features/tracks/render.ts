import fs from 'node:fs';
import path from 'node:path';

import katex from 'katex';
import MarkdownIt from 'markdown-it';
import container from 'markdown-it-container';
import texmath from 'markdown-it-texmath';

// Le rendu HTML d'une fiche, le même que celui des PDF et de la maquette
// (scripts/lib/fiches.mjs) : encadrés colorés, formules KaTeX, figures.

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

const escapeAttribute = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// imageUrl(nom) : l'adresse d'une image du dossier figures/ du chapitre
export const renderFiche = (file: string, imageUrl: (name: string) => string) => {
  const raw = fs.readFileSync(file, 'utf8');
  const body = raw.replace(/^---\n[\s\S]*?\n---\n/, '');
  const figures = path.join(path.dirname(file), 'figures');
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
    .replace(
      /^\[lignes (\d+)\]$/gm,
      (_, n: string) => `<div class="lignes">${'<div></div>'.repeat(Number(n))}</div>`,
    )
    .replace(/^\[cadre (\d+)\]$/gm, (_, n: string) => `<div class="cadre" style="--n:${n}"></div>`)
    // [...=réponse] : la réponse attendue suit le champ, dans un attribut que la
    // mise en formulaire retire avant tout envoi au navigateur. [...~réponse] : toute
    // écriture égale convient
    .replace(/\[\.\.\.(?:([=~])([^\]]*))?\]/g, (_, mark?: string, expected?: string) =>
      expected === undefined
        ? '<span class="trou"></span>'
        : `<span class="trou" data-expected="${escapeAttribute(expected)}"${mark === '~' ? ' data-match="value"' : ''}></span>`,
    );
  return md.render(nonBreaking(html), {});
};
