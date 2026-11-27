// Lecture et rendu HTML des fiches Markdown, partagés par les PDF et la maquette du site
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import MarkdownIt from 'markdown-it';
import container from 'markdown-it-container';
import texmath from 'markdown-it-texmath';
import katex from 'katex';

export const ROOT = path.resolve(import.meta.dirname, '../..');
// Un parcours = un programme et une année ; chaque parcours a son dossier complet dans chapitres/
export const PARCOURS = process.env.PARCOURS || '3eme-2026-2027';
export const SRC = path.join(ROOT, 'chapitres', PARCOURS);

export const MATIERES = {
  maths: 'Mathématiques',
  francais: 'Français',
  histoire: 'Histoire',
  geographie: 'Géographie',
  emc: 'Enseignement moral et civique',
  'physique-chimie': 'Physique-chimie',
  svt: 'SVT',
  technologie: 'Technologie',
};

const BOXES = {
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
    render(tokens, idx) {
      const t = tokens[idx];
      if (t.nesting !== 1) {
        return '</div>\n';
      }
      const custom = t.info.trim().slice(name.length).trim();
      return `<div class="box ${name}"><div class="box-title">${md.renderInline(custom || label)}</div>\n`;
    },
  });
}
// ::::colonnes … [colonne] … :::: : deux colonnes
md.use(container, 'colonnes', {
  render(tokens, idx) {
    return tokens[idx].nesting === 1 ? '<div class="colonnes"><div>\n' : '</div></div>\n';
  },
});

// Espaces insécables de la typographie française (hors formules $…$ et balises HTML/SVG)
function insecables(text) {
  return text.split(/(\$\$?[^$]*\$\$?|<[^>]+>)/).map((part, i) => (i % 2
    ? part
    : part
      .replace(/ ([?!;:»])/g, ' $1')
      .replace(/« /g, '« ')
      // nombre + unité (30 %, 15 °C, 2 m) et milliers (345 000)
      .replace(/(\d) (?=[^\s|*_])/g, '$1 '))).join('');
}

// imageSrc(chemin absolu) donne l'adresse d'une image : fichier local pour les PDF, chemin relatif pour le site
export function parse(file, imageSrc = (p) => pathToFileURL(p).href) {
  const raw = fs.readFileSync(file, 'utf8');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) {
    throw new Error(`Frontmatter manquant : ${file}`);
  }
  const meta = Object.fromEntries(
    m[1].split('\n').map((l) => l.split(/:\s*(.*)/s).slice(0, 2).map((s) => s.trim())),
  );
  // [figure nom largeur] : SVG du dossier figures/ du chapitre, inséré tel quel
  const figure = (_, nom, largeur) => {
    const svg = fs.readFileSync(path.join(path.dirname(file), 'figures', `${nom}.svg`), 'utf8');
    return `<div class="figure" style="width:${largeur ?? '100%'}">${svg.replace(/\n\s*/g, ' ')}</div>`;
  };
  // [image fichier.jpg largeur] : image du dossier figures/ du chapitre
  const image = (_, nom, largeur) => {
    const src = imageSrc(path.join(path.dirname(file), 'figures', nom));
    return `<div class="figure image" style="width:${largeur ?? '100%'}"><img src="${src}" alt=""></div>`;
  };
  // [lignes N] : N lignes de réponse ; [cadre N] : zone de calcul de N lignes
  const body = m[2]
    // ::: explication … ::: (« Explique-moi comme si j'avais 5 ans ») : seulement sur le site
    .replace(/^::: explication\n[\s\S]*?\n:::$/gm, '')
    .replace(/^\[figure ([\w-]+)(?: (\S+))?\]$/gm, figure)
    .replace(/^\[image ([\w.-]+)(?: (\S+))?\]$/gm, image)
    .replace(/^\[colonne\]$/gm, '</div><div>')
    .replace(/^\[saut\]$/gm, '<div class="saut"></div>')
    .replace(/^\[lignes (\d+)\]$/gm, (_, n) => `<div class="lignes">${'<div></div>'.repeat(Number(n))}</div>`)
    .replace(/^\[cadre (\d+)\]$/gm, (_, n) => `<div class="cadre" style="--n:${n}"></div>`)
    // [...=réponse] ou [...~réponse] : la réponse attendue ne s'imprime pas ; ☑ (la bonne case) s'imprime ☐
    .replace(/\[\.\.\.(?:[=~][^\]]*)?\]/g, '<span class="trou"></span>')
    .replace(/☑/g, '☐');
  return { meta, html: md.render(insecables(body)) };
}

// cours.md, exercices-2.md, corrige.md : type de fiche et numéro
export function docType(file) {
  const base = path.basename(file, '.md');
  const [, type, numero] = base.match(/^(cours|exercices|corrige)(?:-(\d+))?$/) ?? [];
  return { base, type, numero };
}

export function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : e.name.endsWith('.md') ? [p] : [];
  });
}

// Ordre d'impression : préfixe numérique du nom de PDF (1-cours, 2-exercices-1, 8-corrige-1, 9-corrige-2)
const ORDRE = { cours: 1, exercices: 2, corrige: 8 };
export function pdfName({ base, type, numero }) {
  return `${ORDRE[type] + (numero ? Number(numero) - 1 : 0)}-${base}.pdf`;
}
