// Rassemble les fiches rendues en HTML dans docs/02-maquettes/fiches-data.js, lu par la maquette du site
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, SRC, PARCOURS, MATIERES, parse, docType, pdfName } from '../lib/fiches.mjs';

const SITE = path.join(ROOT, 'docs', '02-maquettes');
const OUT = path.join(SITE, 'fiches-data.js');
const rel = (p) => path.relative(SITE, p).split(path.sep).join('/');

// Chapitres prévus : lignes « | M01 | Nom du chapitre | … » de la liste <matiere>.md du parcours
function themesPrevus(matiere) {
  const file = path.join(SRC, `${matiere}.md`);
  if (!fs.existsSync(file)) {
    return [];
  }
  return [...fs.readFileSync(file, 'utf8').matchAll(/^\| ([A-Z]\d{2}) \| (.+?) \|/gm)]
    .map(([, code, nom]) => ({ code, nom: nom.split(/ : | \(/)[0].replace(/\$[^$]*\$/g, '').trim() }));
}

function theme(matiere, dossier, prevu) {
  const dir = path.join(SRC, matiere, dossier);
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort();
  if (!files.length) {
    return { ...prevu, dispo: false };
  }
  const t = { ...prevu, dossier, dispo: true, exercices: [] };
  for (const f of files) {
    const file = path.join(dir, f);
    const doc = docType(file);
    const { meta, html } = parse(file, rel);
    const pdf = path.join(SRC, matiere, dossier, pdfName(doc));
    const entry = { html, pdf: fs.existsSync(pdf) ? rel(pdf) : null };
    if (doc.type === 'cours') {
      t.titre = meta.titre;
      t.cours = entry;
    } else if (doc.type === 'exercices') {
      t.exercices.push({ numero: Number(doc.numero), duree: meta.duree, ...entry });
    } else if (doc.type === 'corrige') {
      t.corrige = entry;
    }
  }
  t.titre ??= prevu.nom;
  return t;
}

const data = Object.entries(MATIERES).map(([matiere, nom]) => {
  const dossiers = fs.existsSync(path.join(SRC, matiere)) ? fs.readdirSync(path.join(SRC, matiere)) : [];
  const parCode = Object.fromEntries(dossiers.map((d) => [d.split('-')[0], d]));
  const prevus = themesPrevus(matiere);
  // Un dossier absent du cadrage reste listé, à la fin
  for (const code of Object.keys(parCode)) {
    if (!prevus.some((p) => p.code === code)) {
      prevus.push({ code, nom: parCode[code].split('-').slice(1).join(' ') });
    }
  }
  const themes = prevus.map((p) => (parCode[p.code] ? theme(matiere, parCode[p.code], p) : { ...p, dispo: false }));
  return { matiere, nom, themes };
});

fs.writeFileSync(OUT, `// Généré par « npm run maquette » à partir de chapitres/${PARCOURS}/ : ne pas modifier à la main.\nwindow.FICHES = ${JSON.stringify(data)};\n`);
const dispo = data.flatMap((m) => m.themes).filter((t) => t.dispo).length;
console.log(`✓ ${path.relative(ROOT, OUT)} : ${dispo} chapitres avec fiches, ${data.flatMap((m) => m.themes).length} chapitres prévus (${Math.round(fs.statSync(OUT).size / 1024)} Ko)`);
