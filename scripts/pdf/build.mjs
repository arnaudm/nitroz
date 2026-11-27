// Convertit chapitres/<parcours>/<matiere>/<chapitre>/*.md en PDF A4 (via Chrome headless), rangés à côté des sources
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { ROOT, SRC, MATIERES, parse, docType, walk, pdfName } from '../lib/fiches.mjs';

const OUT = SRC;
const BUILD = path.join(os.tmpdir(), 'bepc-pdf', String(process.pid));
const PAGE_MM = 277;
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PROFIL = fs.mkdtempSync(path.join(os.tmpdir(), 'bepc-chrome-'));

const TYPES = { cours: 'Fiche de cours', exercices: 'Exercices', corrige: 'Corrigé' };
const BILAN = `<footer class="bilan"><strong>Mon bilan :</strong>
<span>☐ 😀 facile</span><span>☐ 🙂 moyen</span><span>☐ 😕 difficile</span>
<span class="revoir">À revoir : ……………………………………</span></footer>`;

// Les deux chevrons du logo du site (front/src/components/ui/icons.tsx)
const LOGO = '<svg viewBox="0 0 24 24"><path d="M2 5h5.5l6 7-6 7H2l6-7zM10.5 5H16l6 7-6 7h-5.5l6-7z"/></svg>';
const GENERE_LE = new Date().toLocaleDateString('fr-FR');

// Réf. du document : M01 / Cours, M01 / Exercices 2, M01 / Corrigé
const reference = (meta) =>
  `${meta.code} / ${{ cours: 'Cours', exercices: `Exercices ${meta.numero}`, corrige: 'Corrigé' }[meta.type]}`;

// Pied de chaque page, dans la marge du bas
const footer = (meta) => `<style>@page {
  @bottom-left { content: "nitroz.fr"; }
  @bottom-center { content: "Réf. ${reference(meta)}"; }
  @bottom-right { content: "Généré le ${GENERE_LE}"; }
}</style>`;

function header(meta, matiere) {
  const type = TYPES[meta.type] + (meta.numero ? ` ${meta.numero}` : '');
  const right = meta.type === 'exercices'
    ? `<span>⏱ ${meta.duree}</span><span>Date : ………………</span>`
    : meta.type === 'corrige' ? '<span>Pour le parent</span>' : '';
  return `<header class="${meta.type}">
  <div class="marque"><span class="logo">${LOGO}</span>Nitroz</div>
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
<script>document.fonts.ready.then(() => { document.body.dataset.h = Math.round(document.body.scrollHeight * 25.4 / 96); });</script>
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
  const { base, type, numero } = doc;
  if (!type) {
    throw new Error(`Nom de fichier inattendu : ${rel}`);
  }
  const parsed = parse(file);
  const meta = { ...parsed.meta, code: theme.split('-')[0], type, numero };
  const { html } = parsed;
  const htmlFile = path.join(BUILD, matiere, theme, `${base}.html`);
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
  const warn = pages > 1 && meta.type !== 'corrige';
  console.log(`${warn ? '⚠️ ' : '✓ '} ${path.relative(ROOT, pdfFile)} (${pages} p., contenu ${h} mm / ${PAGE_MM} mm par page)`);
}

fs.rmSync(PROFIL, { recursive: true, force: true });
