// Convertit chapitres/<parcours>/<matiere>/<chapitre>/*.md en PDF A4 (via Chrome headless), rangés à côté des sources
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { ROOT, SRC, MATIERES, parse, docType, walk, pdfName, withExerciseTitles } from '../lib/fiches.mjs';

const OUT = SRC;
const BUILD = path.join(os.tmpdir(), 'bepc-pdf', String(process.pid));
const PAGE_MM = 277;
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PROFIL = fs.mkdtempSync(path.join(os.tmpdir(), 'bepc-chrome-'));

const TYPES = { cours: 'Fiche de cours', exercices: 'Feuille', corrige: 'Corrigé' };
const BILAN = `<footer class="bilan"><strong>Mon bilan :</strong>
<span>☐ 😀 facile</span><span>☐ 🙂 moyen</span><span>☐ 😕 difficile</span>
<span class="revoir">À revoir : ……………………………………</span></footer>`;

// La tête du renard, logo du site (front/src/components/layout/site-shell.tsx)
const LOGO = `<img class="logo" src="${pathToFileURL(path.join(ROOT, 'front/src/assets/mascotte/renard-tete.svg')).href}" alt="">`;
const GENERE_LE = new Date().toLocaleDateString('fr-FR');

// Réf. du document, la même que sur le site : M01-cours, M01-f2, M01-f2-corrige
const reference = (meta) =>
  `${meta.code}-${{ cours: 'cours', exercices: `f${meta.numero}`, corrige: `f${meta.numero}-corrige` }[meta.type]}`;

// Pied de chaque page, dans la marge du bas
const footer = (meta) => `<style>@page {
  @bottom-left { content: "nitroz.fr"; }
  @bottom-center { content: "Réf. ${reference(meta)}"; }
  @bottom-right { content: "Généré le ${GENERE_LE}"; }
}</style>`;

// `calculatrice: oui | non` de l'en-tête de la feuille ; sans la clé, rien
const CALCULATRICE = { oui: 'Calculatrice autorisée', non: 'Sans calculatrice' };
const calculatrice = (meta) =>
  CALCULATRICE[meta.calculatrice] ? `<span>${CALCULATRICE[meta.calculatrice]}</span>` : '';

function header(meta, matiere) {
  const type = meta.type === 'corrige'
    ? `Corrigé · Feuille ${meta.numero}`
    : TYPES[meta.type] + (meta.numero ? ` ${meta.numero}` : '');
  const right = meta.type === 'exercices'
    ? `<span>⏱ ${meta.duree}</span>${calculatrice(meta)}<span>Date : ………………</span>`
    : meta.type === 'corrige' ? '<span>Pour le parent</span>' : '';
  return `<header class="${meta.type}">
  <div class="marque">${LOGO}Nitroz</div>
  <div class="tag">${MATIERES[matiere]} · ${meta.code}</div>
  <h1>${meta.titre}</h1>
  <div class="sub"><span class="type">${type}</span>${right}</div>
</header>`;
}

function page(meta, matiere, html) {
  const nm = (p) => pathToFileURL(path.join(ROOT, 'node_modules', p)).href;
  const css = pathToFileURL(path.join(import.meta.dirname, 'fiche.css')).href;
  return `<!doctype html>
<html lang="fr"><head><meta charset="utf-8">
<title>${meta.code} ${meta.titre}</title>
<link rel="stylesheet" href="${nm('katex/dist/katex.min.css')}">
<link rel="stylesheet" href="${nm('@fontsource/atkinson-hyperlegible/400.css')}">
<link rel="stylesheet" href="${nm('@fontsource/atkinson-hyperlegible/700.css')}">
<link rel="stylesheet" href="${nm('@fontsource/atkinson-hyperlegible/400-italic.css')}">
<link rel="stylesheet" href="${pathToFileURL(path.join(ROOT, 'front/node_modules/@fontsource/rubik/800-italic.css')).href}">
<link rel="stylesheet" href="${css}">
${footer(meta)}
</head><body class="${matiere} ${meta.type}">
${header(meta, matiere)}
<main>${html}</main>
${meta.type === 'exercices' ? BILAN : ''}
<script>document.fonts.ready.then(() => { document.body.dataset.h = Math.round(document.body.scrollHeight * 25.4 / 96); document.body.dataset.w = Math.round(document.body.scrollWidth * 25.4 / 96); document.body.dataset.cw = Math.round(document.body.clientWidth * 25.4 / 96); });</script>
</body></html>`;
}

const filter = process.argv[2];
// Seulement les dossiers de matière : les listes de chapitres et parcours.md, à la racine du parcours, ne sont pas des fiches
const files = Object.keys(MATIERES)
  .filter((m) => fs.existsSync(path.join(SRC, m)))
  .flatMap((m) => walk(path.join(SRC, m)))
  .filter((f) => !filter || f.includes(filter))
  .sort();
for (const file of files) {
  const rel = path.relative(SRC, file);
  const matiere = rel.split(path.sep)[0];
  const theme = path.basename(path.dirname(file));
  const doc = docType(file);
  const { type, numero } = doc;
  if (!type) {
    throw new Error(`Nom de fichier inattendu : ${rel}`);
  }
  const parsed = parse(file);
  const code = theme.split('-')[0];
  // Le corrigé donne un PDF par feuille (« # Feuille N »), servi dès que la feuille est faite
  const parts = type === 'corrige'
    ? corrigeParFeuille(parsed.html, rel).map((p) => ({ ...p, html: withExerciseTitles(p.html, file, p.numero) }))
    : [{ numero, html: parsed.html, doc }];
  if (type === 'corrige') {
    fs.rmSync(path.join(OUT, matiere, theme, '9-corrige.pdf'), { force: true });
  }
  for (const part of parts) {
    render({ ...parsed.meta, code, type, numero: part.numero }, matiere, theme, part);
  }
}

function render(meta, matiere, theme, { html, doc }) {
  const htmlFile = path.join(BUILD, matiere, theme, `${doc.base}.html`);
  const pdfFile = path.join(OUT, matiere, theme, pdfName(doc));
  fs.mkdirSync(path.dirname(htmlFile), { recursive: true });
  fs.mkdirSync(path.dirname(pdfFile), { recursive: true });
  fs.writeFileSync(htmlFile, page(meta, matiere, html));

  execFileSync(CHROME, [
    '--headless', '--disable-gpu', `--user-data-dir=${PROFIL}`, '--no-pdf-header-footer', '--virtual-time-budget=3000',
    `--print-to-pdf=${pdfFile}`, pathToFileURL(htmlFile).href,
  ], { stdio: 'ignore' });

  const pages = (fs.readFileSync(pdfFile, 'latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
  const dom = execFileSync(CHROME, [
    '--headless', '--disable-gpu', `--user-data-dir=${PROFIL}`, '--virtual-time-budget=3000', '--dump-dom', pathToFileURL(htmlFile).href,
  ], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  const h = Number(dom.match(/data-h="(\d+)"/)?.[1] ?? 0);
  const w = Number(dom.match(/data-w="(\d+)"/)?.[1] ?? 0);
  const cw = Number(dom.match(/data-cw="(\d+)"/)?.[1] ?? 0);
  // Un contenu plus large que la page (tableau, formule) fait réduire toute la page par Chrome
  const tropLarge = w > cw + 1;
  const warn = (pages > 1 && meta.type !== 'corrige') || tropLarge;
  const largeur = tropLarge ? `, trop large : ${w} mm / ${cw} mm, la page est réduite` : '';
  console.log(`${warn ? '⚠️ ' : '✓ '} ${path.relative(ROOT, pdfFile)} (${pages} p., contenu ${h} mm / ${PAGE_MM} mm par page${largeur})`);
}

// <h1>Feuille 1</h1> … <h1>Feuille 2</h1> … : une partie par feuille, sans son titre
function corrigeParFeuille(html, rel) {
  const blocs = html.split(/<h1[^>]*>\s*Feuille\s+(\d+)\b[^<]*<\/h1>/);
  if (blocs.length < 3) {
    throw new Error(`Corrigé sans « # Feuille N » : ${rel}`);
  }
  const parts = [];
  for (let i = 1; i < blocs.length; i += 2) {
    const numero = blocs[i];
    parts.push({ numero, html: blocs[i + 1], doc: { base: `corrige-${numero}`, type: 'corrige', numero } });
  }
  return parts;
}

fs.rmSync(PROFIL, { recursive: true, force: true });
