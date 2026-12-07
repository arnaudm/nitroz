import assert from 'assert';
import fs from 'node:fs';
import path from 'node:path';

import { compare, fixedMessage, readToReview, unknownMessage } from '../../../content/a-reprendre';
import type { ToReviewLine } from '../../../content/a-reprendre';
import { describeProblem } from '../../../content/declared-checks';
import { readTrackContent, toReviewFile } from '../../../content/track';
import type { TrackContent } from '../../../content/track';
import { asMath, parseExpression, sameForm } from '../../../app/features/study-sessions/math';
import {
  getCorrectedSheet,
  getLessonHtml,
  getWorksheetForm,
} from '../../../app/features/tracks/chapters.service';
import { SUBJECTS, findChaptersDir, getTrack } from '../../../app/features/tracks/tracks.service';
import type { Track } from '../../../app/features/tracks/tracks.service';

// Toutes les fiches du dépôt, telles que le site les lit : une erreur de rédaction casse
// ce test plutôt que la correction d'un élève. Les vérifications 1 à 17 sont celles de
// docs/03-specs/format-corrige.md ; un défaut connu est listé dans a-reprendre.tsv.

const root = findChaptersDir();
const repo = path.dirname(root);

const tracks = fs
  .readdirSync(root, { withFileTypes: true })
  .filter(
    (entry) => entry.isDirectory() && fs.existsSync(path.join(root, entry.name, 'parcours.md')),
  )
  .map((entry) => getTrack(entry.name)!);

const worksheetProblems = (track: Track, code: string, worksheet: 1 | 2): string[] => {
  const form = getWorksheetForm(track.code, code, worksheet);
  if (!form) {
    return [];
  }
  const problems: string[] = [];
  if (!getCorrectedSheet(track.code, code, worksheet, { forStudent: true })) {
    problems.push(
      `feuille ${worksheet} : pas de partie « # Feuille ${worksheet} » dans corrige.md`,
    );
  }
  for (const q of form.questions) {
    for (const expected of q.expected ?? []) {
      const latex = asMath(expected);
      const expr = latex === null ? null : parseExpression(latex);
      if (expr && !sameForm(expr, expr)) {
        problems.push(`feuille ${worksheet}, ${q.ref} : expression instable « ${expected} »`);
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
      let content: TrackContent;
      let toReview: ToReviewLine[];
      before(() => {
        content = readTrackContent(track.code);
        toReview = readToReview(toReviewFile(track.code));
      });

      it('ne garde dans a-reprendre.tsv que des défauts encore présents', () => {
        const defects = content.problems.filter((p) => !p.error);
        const { fixed, unknown } = compare(defects, toReview, content.refs);
        assert.deepStrictEqual([...fixed.map(fixedMessage), ...unknown.map(unknownMessage)], []);
      });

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
            const own = content.problems.filter((p) => p.ref.startsWith(`${chapter.code}-`));
            // une erreur échoue toujours ; un défaut, s'il n'est pas dans a-reprendre.tsv
            const { unlisted } = compare(
              own.filter((p) => !p.error),
              toReview,
              content.refs,
            );
            problems.push(
              ...own.filter((p) => p.error).map((p) => describeProblem(p, repo)),
              ...unlisted.map((d) => describeProblem({ ...d, error: false }, repo)),
            );
          } catch (err) {
            problems.push(`lecture impossible : ${(err as Error).message}`);
          }
          assert.deepStrictEqual(problems, []);
        });
      }

      it('lit chaque bilan d’entrée sans erreur de rédaction', () => {
        const problems = content.problems
          .filter((p) => p.ref.startsWith('BILAN'))
          .map((p) => describeProblem(p, repo));
        assert.deepStrictEqual(problems, []);
      });

      it('renvoie, depuis chaque bilan, vers un chapitre du parcours', () => {
        const codes = new Set(chapters.map((c) => c.code));
        const strays = content.chapters
          .filter((c) => c.code === 'BILAN')
          .flatMap((bilan) =>
            (bilan.key?.sheets ?? []).flatMap((sheet) =>
              sheet.exercises
                .filter((e) => e.diagnostic && !codes.has(e.diagnostic.chapter))
                .map(
                  (e) =>
                    `${path.relative(repo, bilan.keyFile)}:${e.diagnostic!.line} ` +
                    `exercice ${e.number} renvoie vers « ${e.diagnostic!.chapter} », absent du parcours`,
                ),
            ),
          );
        assert.deepStrictEqual(strays, []);
      });
    });
  }
});
