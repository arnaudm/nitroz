import assert from 'assert';
import fs from 'node:fs';
import path from 'node:path';

import { asMath, parseExpression, sameForm } from '../../../app/features/study-sessions/math';
import { UNITS } from '../../../app/features/study-sessions/units';
import {
  getAnswerKeyHtml,
  getLessonHtml,
  getWorksheetForm,
} from '../../../app/features/tracks/chapters.service';
import { SUBJECTS, findChaptersDir, getTrack } from '../../../app/features/tracks/tracks.service';
import type { Track } from '../../../app/features/tracks/tracks.service';

// Toutes les fiches du dépôt, telles que le site les lit : une erreur de rédaction
// casse ce test plutôt que la correction d'un élève.

const root = findChaptersDir();
const tracks = fs
  .readdirSync(root, { withFileTypes: true })
  .filter(
    (entry) => entry.isDirectory() && fs.existsSync(path.join(root, entry.name, 'parcours.md')),
  )
  .map((entry) => getTrack(entry.name)!);

// Les marques qu'un champ n'a pas reconnues restent dans le HTML
const LEFTOVER = /\[\.\.\.|\[lignes|\[cadre|[☐□☑]/;

const NUMERIC = /^[+−-]?\d[\d\s\u00a0]*([.,]\d+)?$|^[+−-]?\d+\/\d+$/;
// des mots courants après une valeur, qui ne sont pas des unités
const NOT_UNITS = new Set(['et', 'ou', 'c', 'de', 'du', 'en', 'le', 'la', 'un', 'une']);
// une formule chimique (CO², H²O, CO+O²→) n'est pas une unité
const isFormula = (word: string) => /[A-Z]{2}|[²³][A-Za-z]|[+→]/.test(word);
const looksLikeUnit = (word: string) =>
  !isFormula(word) &&
  (/[/²³°%€µΩ]/.test(word) || (/^[A-Za-z]{1,3}$/.test(word) && !NOT_UNITS.has(word.toLowerCase())));

const worksheetProblems = (track: Track, code: string, worksheet: 1 | 2): string[] => {
  const form = getWorksheetForm(track.code, code, worksheet);
  if (!form) {
    return [];
  }
  const problems: string[] = [];
  const where = (ref: string) => `feuille ${worksheet}, ${ref}`;
  if (LEFTOVER.test(form.html.replace(/<[^>]+>/g, ''))) {
    problems.push(`feuille ${worksheet} : une marque de champ n'est pas reconnue`);
  }
  if (!getAnswerKeyHtml(track.code, code, worksheet)) {
    problems.push(
      `feuille ${worksheet} : pas de partie « # Feuille ${worksheet} » dans corrige.md`,
    );
  }
  const refs = new Set<string>();
  for (const q of form.questions) {
    if (refs.has(q.ref)) {
      problems.push(`${where(q.ref)} : identifiant en double`);
    }
    refs.add(q.ref);
    if (q.kind === 'check') {
      if (!q.correct?.length) {
        problems.push(`${where(q.ref)} : aucune case ☑ (« ${q.label} »)`);
      }
      continue;
    }
    if (q.kind !== 'text') {
      continue;
    }
    if (!q.expected?.length) {
      problems.push(`${where(q.ref)} : champ sans réponse attendue (« ${q.label} »)`);
      continue;
    }
    // une unité après une valeur, qui manque à la liste : la réponse avec elle serait à revoir
    if (
      q.after &&
      q.expected.every((e) => NUMERIC.test(e)) &&
      !UNITS.includes(q.after) &&
      looksLikeUnit(q.after)
    ) {
      problems.push(`${where(q.ref)} : unité « ${q.after} » absente de units.ts`);
    }
    for (const expected of q.expected) {
      const latex = asMath(expected);
      if (latex === null) {
        if (expected.includes('$') || expected.includes('\\')) {
          problems.push(`${where(q.ref)} : réponse attendue mal formée « ${expected} »`);
        }
        continue;
      }
      const expr = parseExpression(latex);
      if (!expr) {
        problems.push(`${where(q.ref)} : expression illisible « ${expected} »`);
      } else if (!sameForm(expr, expr)) {
        problems.push(`${where(q.ref)} : expression instable « ${expected} »`);
      }
    }
  }
  return problems;
};

describe('chapitres/ : les fiches', function () {
  this.timeout(120000);

  it('trouve au moins un parcours', () => {
    assert.ok(tracks.length > 0);
  });

  for (const track of tracks) {
    describe(track.code, () => {
      it('liste chaque dossier de chapitre dans sa matière', () => {
        const listed = new Set(
          track.subjects.flatMap((s) => s.chapters.map((c) => c.dir)).filter(Boolean),
        );
        const strays = SUBJECTS.flatMap(({ code }) => {
          const dir = path.join(root, track.code, code);
          return fs.existsSync(dir)
            ? fs
                .readdirSync(dir, { withFileTypes: true })
                .filter((e) => e.isDirectory())
                .map((e) => `${code}/${e.name}`)
            : [];
        }).filter((dir) => !listed.has(dir));
        assert.deepStrictEqual(strays, []);
      });

      const chapters = track.subjects.flatMap((s) => s.chapters).filter((c) => c.available);
      for (const chapter of chapters) {
        it(`${chapter.code} se lit sans erreur de rédaction`, () => {
          const problems: string[] = [];
          try {
            if (!getLessonHtml(track.code, chapter.code)) {
              problems.push('fiche de cours illisible');
            }
            problems.push(
              ...worksheetProblems(track, chapter.code, 1),
              ...worksheetProblems(track, chapter.code, 2),
            );
          } catch (err) {
            problems.push(`lecture impossible : ${(err as Error).message}`);
          }
          assert.deepStrictEqual(problems, []);
        });
      }
    });
  }
});
