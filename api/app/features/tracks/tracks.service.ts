import { logger } from '@igojs/server';
import fs from 'node:fs';
import path from 'node:path';

import { CHAPTER_ROW } from '../../shared/chapter-codes';

// Le contenu n'est pas en base : il est lu dans chapitres/<parcours>/, à la
// demande, puis gardé en mémoire. Il ne change qu'entre deux déploiements.

export const SUBJECTS = [
  { code: 'maths', name: 'Mathématiques' },
  { code: 'francais', name: 'Français' },
  { code: 'histoire', name: 'Histoire' },
  { code: 'geographie', name: 'Géographie' },
  { code: 'emc', name: 'EMC' },
  { code: 'physique-chimie', name: 'Physique-chimie' },
  { code: 'svt', name: 'SVT' },
  { code: 'technologie', name: 'Technologie' },
  { code: 'ses', name: 'SES' },
  { code: 'snt', name: 'SNT' },
] as const;

export type SubjectCode = (typeof SUBJECTS)[number]['code'];

export interface Chapter {
  code: string;
  name: string;
  // dossier des fiches, relatif au parcours ; null tant qu'il n'existe pas
  dir: string | null;
  // fiche de cours et feuille 1 écrites : le chapitre peut être proposé
  available: boolean;
}

export interface Subject {
  code: SubjectCode;
  name: string;
  chapters: Chapter[];
}

export type Cycle = 'primaire' | 'college' | 'lycee';

export interface Track {
  code: string;
  name: string;
  // la classe : « 4ème », « 3ème »
  programme: string;
  cycle: Cycle;
  exam: string;
  // la première épreuve, « AAAA-MM-JJ » : la fin de la trajectoire ; null si inconnue
  examDate: string | null;
  // la fin de l'année scolaire : la fin de la trajectoire d'une classe sans examen
  endDate: string | null;
  open: boolean;
  subjects: Subject[];
}

// Remonte depuis ce fichier jusqu'au dossier chapitres/ : le même code tourne
// depuis les sources (tsx) et depuis dist/
export const findChaptersDir = () => {
  if (process.env.CHAPTERS_DIR) {
    return path.resolve(process.env.CHAPTERS_DIR);
  }
  let dir = __dirname;
  while (dir !== path.dirname(dir)) {
    const candidate = path.join(dir, 'chapitres');
    if (fs.existsSync(candidate)) {
      return candidate;
    }
    dir = path.dirname(dir);
  }
  throw new Error('Dossier chapitres introuvable');
};

// En-tête « clé: valeur » entre deux lignes ---
export const frontMatter = (text: string): Record<string, string> => {
  const block = text.match(/^---\n([\s\S]*?)\n---/);
  if (!block) {
    return {};
  }
  return Object.fromEntries(
    block[1]
      .split('\n')
      .map((line) => line.match(/^([\w-]+):\s*(.*)$/))
      .filter((m): m is RegExpMatchArray => m !== null)
      .map(([, key, value]) => [key, value.trim()]),
  );
};

// Lignes « | M01 | Nom du chapitre : précisions | … » de <matiere>.md. Le nom
// s'arrête avant les précisions, comme sur le site.
const readChapters = (trackDir: string, subject: string): Chapter[] => {
  const file = path.join(trackDir, `${subject}.md`);
  if (!fs.existsSync(file)) {
    return [];
  }
  const subjectDir = path.join(trackDir, subject);
  const dirs = fs.existsSync(subjectDir) ? fs.readdirSync(subjectDir) : [];
  return [...fs.readFileSync(file, 'utf8').matchAll(CHAPTER_ROW)].map(([, code, name]) => {
    const dir = dirs.find((d) => d.startsWith(`${code}-`));
    const full = dir && path.join(subjectDir, dir);
    return {
      code,
      name: name
        .split(/ : | \(/)[0]
        .replace(/\$[^$]*\$/g, '')
        .trim(),
      dir: dir ? `${subject}/${dir}` : null,
      available:
        !!full &&
        fs.existsSync(path.join(full, 'cours.md')) &&
        fs.existsSync(path.join(full, 'feuille-1.md')),
    };
  });
};

// Une valeur inconnue ferait parler l'accueil du brevet à une classe de primaire :
// elle se signale au lieu de passer pour du collège.
export const readCycle = (code: string, value: string | undefined): Cycle => {
  if (value === undefined || value === 'college') {
    return 'college';
  }
  if (value === 'primaire' || value === 'lycee') {
    return value;
  }
  logger.warn('unknown track cycle', { track: code, cycle: value });
  return 'college';
};

const isDate = (value: string | undefined): value is string =>
  /^\d{4}-\d{2}-\d{2}$/.test(value ?? '');

const cache = new Map<string, Track>();

const readTrack = (root: string, code: string): Track | null => {
  const file = path.join(root, code, 'parcours.md');
  if (!fs.existsSync(file)) {
    return null;
  }
  const meta = frontMatter(fs.readFileSync(file, 'utf8'));
  return {
    code,
    name: meta.nom ?? code,
    programme: meta.programme ?? meta.nom ?? code,
    cycle: readCycle(code, meta.cycle),
    exam: meta.examen ?? '',
    examDate: isDate(meta['date-examen']) ? meta['date-examen'] : null,
    endDate: isDate(meta['date-fin']) ? meta['date-fin'] : null,
    open: meta.ouvert === 'oui',
    subjects: SUBJECTS.map((s) => ({
      ...s,
      chapters: readChapters(path.join(root, code), s.code),
    })),
  };
};

export const getTrack = (code: string): Track | null => {
  const cached = cache.get(code);
  if (cached) {
    return cached;
  }
  const track = readTrack(findChaptersDir(), code);
  if (track) {
    cache.set(code, track);
  }
  return track;
};

// Les parcours ouverts à l'inscription : ceux dont parcours.md dit « ouvert: oui »
export const listOpenTracks = (): Track[] => {
  const root = findChaptersDir();
  return fs
    .readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => getTrack(entry.name))
    .filter((track): track is Track => track?.open === true)
    .toSorted((a, b) => a.code.localeCompare(b.code));
};
