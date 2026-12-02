// Lecture des fiches Markdown, partagée par les PDF et la maquette (archivée) ; le rendu
// HTML est celui du site (api/app/features/tracks/render.ts)
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
// Node lit le TypeScript tel quel (sans types) : lancer avec
// --disable-warning=MODULE_TYPELESS_PACKAGE_JSON, l'API n'étant pas un module ES
import { renderFiche, renderInline } from '../../api/app/features/tracks/render.ts';

export const ROOT = path.resolve(import.meta.dirname, '../..');
// Un parcours = un programme et une année ; chaque parcours a son dossier complet dans chapitres/
export const PARCOURS = process.env.PARCOURS || '3eme-2026-2027';
// FICHES_DIR : pnpm pdf lit un autre dossier, et y écrit les PDF (des feuilles de test, une
// copie des fiches), sans toucher à chapitres/. pnpm maquette le lit aussi : elle est
// archivée et ne se relance pas
export const SRC = process.env.FICHES_DIR
  ? path.resolve(process.env.FICHES_DIR)
  : path.join(ROOT, 'chapitres', PARCOURS);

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

// L'en-tête « clé: valeur » entre deux lignes --- ; null sans en-tête
function frontMatterOf(raw) {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n/);
  return m
    ? Object.fromEntries(
        m[1].split('\n').map((l) => l.split(/:\s*(.*)/s).slice(0, 2).map((s) => s.trim())),
      )
    : null;
}

// imageSrc(chemin absolu) donne l'adresse d'une image : fichier local pour les PDF, chemin relatif pour le site
export function parse(file, imageSrc = (p) => pathToFileURL(p).href) {
  let meta = frontMatterOf(fs.readFileSync(file, 'utf8'));
  // le corrigé au format de US-52 n'a pas d'en-tête : le titre est celui de la fiche de cours
  const cours = path.join(path.dirname(file), 'cours.md');
  if (!meta && path.basename(file) === 'corrige.md' && fs.existsSync(cours)) {
    meta = { titre: frontMatterOf(fs.readFileSync(cours, 'utf8'))?.titre ?? '' };
  }
  if (!meta) {
    throw new Error(`Frontmatter manquant : ${file}`);
  }
  return { meta, html: render(file, imageSrc) };
}

function render(file, imageSrc) {
  // le rendu du site, en mode impression : une seule grammaire pour les deux
  return renderFiche(file, (nom) => imageSrc(path.join(path.dirname(file), 'figures', nom)), {
    print: true,
  });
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

// Le corrigé au format de US-52 écrit « ## Exercice N » sans titre : chaque partie prend
// le titre de son exercice dans la feuille (exercices-N.md, à côté du corrigé)
export function withExerciseTitles(html, corrige, numero) {
  const feuille = path.join(path.dirname(corrige), `exercices-${numero}.md`);
  if (!fs.existsSync(feuille)) {
    return html;
  }
  const titles = new Map(
    [...fs.readFileSync(feuille, 'utf8').matchAll(/^## (Exercice (\d+)\b.*)$/gm)].map(
      ([, heading, n]) => [n, renderInline(heading.trim())],
    ),
  );
  return html.replace(/<h2>Exercice (\d+)<\/h2>/g, (h2, n) =>
    titles.has(n) ? `<h2>${titles.get(n)}</h2>` : h2,
  );
}
