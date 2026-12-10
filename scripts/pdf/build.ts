// pnpm pdf : imprime avec Chrome (piloté par Playwright) la page du site de chaque fiche
// (US-49), rangée à côté de ses sources. Tout se fait sur le poste : le front construit avec la page /impression
// (VITE_PRINT), servi par un serveur local qui lit les fiches comme l'API, sans base ni
// connexion. Rien ne contacte un serveur distant.
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';

import type { Browser } from '@playwright/test';

import { PDF_NAMES, printedOf, printFiche } from '../../api/app/features/tracks/print';
import type { Printed } from '../../api/app/features/tracks/print';
import { SUBJECTS } from '../../api/app/features/tracks/tracks.service';

const run = promisify(execFile);

const ROOT = path.resolve(import.meta.dirname, '../..');
// Un parcours = un programme et une année ; la 3ème par défaut
const PARCOURS = process.env.PARCOURS || '3eme-2026-2027';
// FICHES_DIR : lire un autre dossier que chapitres/ (des feuilles de test, une copie des
// fiches), et y écrire les PDF : <dossier>/<matière>/<chapitre>/
const SRC = process.env.FICHES_DIR
  ? path.resolve(process.env.FICHES_DIR)
  : path.join(ROOT, 'chapitres', PARCOURS);
const PAGE_MM = 277;
// des pages imprimées en parallèle, dans un seul Chrome
const WORKERS = Math.max(1, Math.min(4, os.availableParallelism() - 1));
// Playwright, celui des E2E, pilote le Chrome installé sur le poste
const { chromium } = createRequire(path.join(ROOT, 'e2e/package.json'))(
  '@playwright/test',
) as typeof import('@playwright/test');

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

// Les dossiers de chapitre : <matière>/<code>-<nom>/, filtrés par l'argument (« M02 »)
const filter = process.argv[2];
const chapters = SUBJECTS.map((s) => path.join(SRC, s.code))
  .filter((dir) => fs.existsSync(dir))
  .flatMap((dir) =>
    fs
      .readdirSync(dir, { withFileTypes: true })
      .filter((e) => e.isDirectory() && /^[A-Z]\d[\da-z]\b/.test(e.name))
      .map((e) => path.join(dir, e.name)),
  )
  .filter((dir) => !filter || path.relative(SRC, dir).includes(filter))
  .toSorted();
if (chapters.length === 0) {
  console.error(`Aucun chapitre${filter ? ` pour « ${filter} »` : ''} dans ${SRC}`);
  process.exit(1);
}
const byCode = new Map(chapters.map((dir) => [path.basename(dir).split('-')[0], dir]));

// 1. Le front, construit avec la page /impression, sans observabilité
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nitroz-pdf-'));
const dist = path.join(tmp, 'front');
console.log('Construction du front d’impression…');
await run('pnpm', ['--filter', './front', 'exec', 'vite', 'build', '--outDir', dist, '--emptyOutDir'], {
  cwd: ROOT,
  env: {
    ...process.env,
    VITE_PRINT: 'true',
    VITE_FARO_URL: '',
    FARO_API_KEY: '',
  },
  maxBuffer: 64 * 1024 * 1024,
});

// 2. Le serveur local : le front construit, et les fiches lues dans leurs fichiers
const today = new Date();
const send = (res: http.ServerResponse, status: number, type: string, body: string | Buffer) => {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(body);
};
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname);
  const fiche = /^\/api\/print\/([A-Z]\d[\da-z])\/([\w-]+)$/.exec(url);
  if (fiche) {
    const dir = byCode.get(fiche[1]);
    const name = fiche[2] as Printed;
    const data =
      dir && name in PDF_NAMES ? printFiche(dir, name, `/api/print/figures/${fiche[1]}/`, today) : null;
    return data
      ? send(res, 200, TYPES['.json'], JSON.stringify(data))
      : send(res, 404, TYPES['.json'], '{"status":404}');
  }
  const figure = /^\/api\/print\/figures\/([A-Z]\d[\da-z])\/([\w-]+\.\w+)$/.exec(url);
  if (figure) {
    const file = path.join(byCode.get(figure[1]) ?? '', 'figures', figure[2]);
    return fs.existsSync(file)
      ? send(res, 200, TYPES[path.extname(file)] ?? 'application/octet-stream', fs.readFileSync(file))
      : send(res, 404, 'text/plain', 'introuvable');
  }
  const file = path.join(dist, path.normalize(url));
  const asset = file.startsWith(dist) && fs.existsSync(file) && fs.statSync(file).isFile();
  const served = asset ? file : path.join(dist, 'index.html');
  send(res, 200, TYPES[path.extname(served)] ?? 'application/octet-stream', fs.readFileSync(served));
});
await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = (server.address() as { port: number }).port;

// 3. Chaque fiche, imprimée puis mesurée
const pagesOf = (file: string) =>
  fs.existsSync(file)
    ? (fs.readFileSync(file, 'latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length
    : null;

const jobs = chapters.flatMap((dir) => printedOf(dir).map((fiche) => ({ dir, fiche })));
const results: { line: string; warn: boolean; changed: string | null }[] = [];

const print = async (browser: Browser, { dir, fiche }: (typeof jobs)[number]) => {
  const code = path.basename(dir).split('-')[0];
  const url = `http://127.0.0.1:${port}/impression/${code}/${fiche}`;
  const pdf = path.join(dir, PDF_NAMES[fiche]);
  const before = pagesOf(pdf);
  const page = await browser.newPage();
  try {
    await page.goto(url);
    // la page se mesure une fois les polices chargées et les champs en place
    await page.waitForFunction(() => document.body.dataset.pret === '1', null, { timeout: 15_000 });
    const { h, w, cw } = await page.evaluate(() => {
      const { h, w, cw } = document.body.dataset;
      return { h: Number(h), w: Number(w), cw: Number(cw) };
    });
    await page.pdf({ path: pdf, preferCSSPageSize: true, printBackground: true });
    const pages = pagesOf(pdf) ?? 0;
    // un contenu plus large que la page (tableau, formule) fait réduire toute la page par Chrome
    const tooWide = w > cw + 1;
    const warn = (pages > 1 && !fiche.startsWith('corrige')) || tooWide;
    const width = tooWide ? `, trop large : ${w} mm / ${cw} mm, la page est réduite` : '';
    results.push({
      line: `${warn ? '⚠️ ' : '✓ '} ${path.relative(ROOT, pdf)} (${pages} p., contenu ${h} mm / ${PAGE_MM} mm par page${width})`,
      warn,
      changed:
        before !== null && before !== pages
          ? `${path.relative(ROOT, pdf)} : ${before} → ${pages} p.`
          : null,
    });
    console.log(results.at(-1)!.line);
  } finally {
    await page.close();
  }
};

let next = 0;
const failures: string[] = [];
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL ?? 'chrome' });
await Promise.all(
  Array.from({ length: Math.min(WORKERS, jobs.length) }, async () => {
    while (next < jobs.length) {
      const job = jobs[next++];
      try {
        await print(browser, job);
      } catch (error) {
        failures.push(`${path.relative(ROOT, job.dir)} ${job.fiche} : ${(error as Error).message}`);
      }
    }
  }),
);
await browser.close();
server.close();
fs.rmSync(tmp, { recursive: true, force: true });

const warned = results.filter((r) => r.warn).length;
const changed = results.flatMap((r) => (r.changed ? [r.changed] : []));
console.log(`\n${results.length} PDF, ${warned} ⚠️`);
if (changed.length > 0) {
  console.log(`Nombre de pages changé :\n${changed.map((c) => `  ${c}`).join('\n')}`);
}
if (failures.length > 0) {
  console.error(`\n${failures.length} PDF non générés :\n${failures.join('\n')}`);
  process.exitCode = 1;
}
