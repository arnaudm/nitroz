import assert from 'assert';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { problemsOf } from '../../../content/declared-checks';
import type { Problem } from '../../../content/declared-checks';
import { loadDeclaredChapter } from '../../../content/declared-sheet';
import {
  calcTargetOf,
  gradeAnswer,
  gradeCalcAgainst,
  hintOf,
  nearMissHint,
} from '../../../app/features/study-sessions/grading';
import { splitList } from '../../../app/features/study-sessions/declared-grading';
import { serialize } from '../../../app/features/study-sessions/study-sessions.dto';
import { hintsOf } from '../../../app/features/study-sessions/study-sessions.service';
import {
  correctedSheetOfFiles,
  formOfFiles,
  getCorrectedSheet,
  zoneForAi,
  keySheetOf,
  readAnswerKey,
  readWorksheet,
} from '../../../app/features/tracks/chapters.service';
import type { Question } from '../../../app/features/tracks/worksheet';
import type { StudySessionRow } from '../../../app/models/StudySession';

// Le format de US-52 (docs/03-specs/format-exercices.md, format-corrige.md), lu sur des
// feuilles de test : les quatre exemples complets des specs, puis des variantes qui
// font échouer chaque vérification. Les fiches de chapitres/ restent à l'ancien format.

const specs = path.resolve(__dirname, '../../../../docs/03-specs');

// Les exemples complets d'une spec, par code de chapitre et numéro de feuille
const examplesOf = (file: string) =>
  new Map(
    [
      ...fs
        .readFileSync(path.join(specs, file), 'utf8')
        .matchAll(/^### [^\n]*: ([A-Z]\d{2}), feuille (\d)\n\n```markdown\n([\s\S]*?)\n```$/gm),
    ].map(([, code, n, body]) => [`${code}-${n}`, `${body}\n`]),
  );

const fiches = examplesOf('format-exercices.md');
const corriges = examplesOf('format-corrige.md');

const dirs: string[] = [];

after(() => {
  for (const dir of dirs) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

interface Chapter {
  code: string;
  worksheet: 1 | 2;
  fiche: string;
  corrige: string;
}

const example = (code: string): Chapter => {
  const key = [...fiches.keys()].find((k) => k.startsWith(`${code}-`))!;
  return {
    code,
    worksheet: Number(key.slice(-1)) as 1 | 2,
    fiche: fiches.get(key)!,
    corrige: corriges.get(key)!,
  };
};

// Un chapitre écrit dans un dossier temporaire : sa feuille, son corrigé, ses figures
const write = ({ code, worksheet, fiche, corrige }: Chapter) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `format-${code}-`));
  dirs.push(dir);
  fs.mkdirSync(path.join(dir, 'figures'));
  fs.writeFileSync(
    path.join(dir, 'figures', 'frequence-cardiaque.svg'),
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"></svg>',
  );
  fs.writeFileSync(path.join(dir, `feuille-${worksheet}.md`), fiche);
  fs.writeFileSync(path.join(dir, 'corrige.md'), corrige);
  return dir;
};

const problems = (chapter: Chapter) =>
  problemsOf(loadDeclaredChapter(chapter.code, write(chapter)));

const formOf = (chapter: Chapter) => {
  const dir = write(chapter);
  return formOfFiles(
    path.join(dir, `feuille-${chapter.worksheet}.md`),
    path.join(dir, 'corrige.md'),
    chapter.code,
    chapter.worksheet,
    'figures/',
  ).form;
};

// La feuille corrigée d'un chapitre (US-48)
const corrected = (chapter: Chapter, forStudent: boolean) => {
  const dir = write(chapter);
  return correctedSheetOfFiles(
    path.join(dir, `feuille-${chapter.worksheet}.md`),
    path.join(dir, 'corrige.md'),
    chapter.code,
    chapter.worksheet,
    'figures/',
    { forStudent },
  )!;
};

const question = (chapter: Chapter, id: string) =>
  formOf(chapter).questions.find((q) => q.ref === `${chapter.code}-f${chapter.worksheet}-${id}`)!;

// Une feuille d'une question, et son corrigé d'une entrée ; mark : le format, suivi au
// besoin de « formule »
const single = (mark: string, entry: string, code = 'H07', after = ''): Question => {
  const [format, ...rest] = mark.split(' ');
  return question(
    {
      code,
      worksheet: 1,
      fiche: `---\ntitre: Essai\nduree: 15 min\n---\n\n## Exercice 1 : Essai\n\n[figure frequence-cardiaque]\n\na) La réponse : [${[format, 'ex1-a', 'moyen', ...rest].join(' ')}]${after}\n`,
      corrige: `# Feuille 1\n\n## Exercice 1\n\n::: correction\nex1-a = ${entry}\n:::\n\n::: erreurs-frequentes\n- Rien.\n:::\n`,
    },
    'ex1-a',
  );
};

const edit = (chapter: Chapter, part: 'fiche' | 'corrige', from: string, to: string): Chapter => {
  assert.ok(chapter[part].includes(from), `${from} absent de ${part}`);
  return { ...chapter, [part]: chapter[part].replace(from, to) };
};

const has = (list: Problem[], check: number, ref: string, line?: number) => {
  const found = list.filter((p) => p.check === check && p.ref === ref);
  assert.ok(
    found.length > 0 && (line === undefined || found.some((p) => p.line === line)),
    `vérification ${check} sur ${ref}${line ? ` ligne ${line}` : ''} attendue, trouvé :\n${list
      .map((p) => `${p.check} ${p.ref}:${p.line} ${p.detail}`)
      .join('\n')}`,
  );
  return found[0];
};

const lineOf = (text: string, needle: string) =>
  text.split('\n').findIndex((l) => l.includes(needle)) + 1;

describe('le format de US-52, sur des feuilles de test', function () {
  this.timeout(20000);

  it('lit les quatre exemples complets des specs', () => {
    assert.deepStrictEqual([...fiches.keys()].toSorted(), ['F09-1', 'H01-1', 'M01-1', 'S16-2']);
    assert.deepStrictEqual([...corriges.keys()].toSorted(), [...fiches.keys()].toSorted());
  });

  for (const code of ['M01', 'F09', 'H01', 'S16']) {
    it(`${code} passe le test des fiches`, () => {
      assert.deepStrictEqual(
        problems(example(code)).map((p) => `${p.check} ${p.ref}:${p.line} ${p.detail}`),
        [],
      );
    });
  }

  describe('la lecture de la fiche', function () {
    it('lit chaque marque : son format, son identifiant, son exercice', () => {
      const form = formOf(example('M01'));
      assert.deepStrictEqual(
        form.questions.map((q) => [q.ref, q.format, q.kind, q.exercise]),
        [
          ['M01-f1-ex1-a', 'nombre', 'text', 1],
          ['M01-f1-ex1-b', 'fraction', 'text', 1],
          ['M01-f1-ex1-c', 'liste', 'text', 1],
          ['M01-f1-ex2-a', 'calcul', 'calc', 2],
          ['M01-f1-ex2-b', 'nombre', 'text', 2],
          ['M01-f1-ex3-a', 'expression', 'text', 3],
          ['M01-f1-ex3-b', 'expression', 'text', 3],
          ['M01-f1-ex3-c', 'nombre', 'text', 3],
          ['M01-f1-ex3-d', 'choix', 'check', 3],
          ['M01-f1-ex3-e', 'rédaction', 'writing', 3],
        ],
      );
      assert.strictEqual(form.calculator, false);
    });

    it('lit le titre de chaque exercice, le 🎓 en fin de titre', () => {
      const m01 = example('M01');
      const dir = write(m01);
      assert.deepStrictEqual(readWorksheet(path.join(dir, 'feuille-1.md'))?.exercises, [
        { label: 'Exercice 1', title: 'Échauffement' },
        { label: 'Exercice 2', title: 'Détailler un calcul' },
        { label: 'Exercice 3', title: 'Développer et raisonner 🎓' },
      ]);
      const old = write(
        edit(
          m01,
          'fiche',
          '## Exercice 3 🎓 : Développer et raisonner',
          '## Exercice 3 : Développer et raisonner 🎓',
        ),
      );
      assert.strictEqual(
        readWorksheet(path.join(old, 'feuille-1.md'))?.exercises[2].title,
        'Développer et raisonner 🎓',
      );
    });

    it('nomme les options : le texte qui suit le rond, ou l’en-tête de la colonne', () => {
      assert.deepStrictEqual(question(example('M01'), 'ex3-d').optionNames, ['oui', 'non']);
      assert.deepStrictEqual(question(example('F09'), 'ex2-a').optionNames, ['COD', 'COI']);
      assert.deepStrictEqual(question(example('F09'), 'ex3-a').optionNames, [
        'écrire à la 1re personne',
        'écrire au futur',
        'raconter une découverte',
      ]);
      assert.deepStrictEqual(question(example('H01'), 'ex2-a').correct, [1]);
      assert.deepStrictEqual(question(example('S16'), 'ex2-a').correct, [0, 2]);
    });

    it('garde l’indice d’un exercice et celui d’une question, hors de la feuille', () => {
      const form = formOf(example('M01'));
      assert.deepStrictEqual(form.hints[1], [
        'Commence par les × et les ÷, puis les + et les −.',
        "Dans a), calcule d'abord 3×4.",
      ]);
      assert.deepStrictEqual(form.questionHints?.['M01-f1-ex1-c'], [
        'Place les nombres sur une droite graduée : le plus petit est le plus à gauche.',
      ]);
      assert.doesNotMatch(form.html, /droite graduée|Commence par/);
    });

    it('lit la correction d’une ligne de tableau, corrigée ou hors note', () => {
      const h01 = example('H01');
      const b = question(h01, 'ex2-b');
      assert.deepStrictEqual(
        [b.kind, b.required, b.label, b.rowCorrection],
        ['writing', false, 'a) La guerre commence en 1916.', { outOfScore: false }],
      );
      assert.deepStrictEqual(question(h01, 'ex2-d').rowCorrection, { outOfScore: true });
    });

    it('réordonner ou insérer une question ne change ni les identifiants, ni les libellés, ni la correction des autres', () => {
      const m01 = example('M01');
      const moved = edit(
        edit(
          m01,
          'fiche',
          'a) $5 + 3 \\times 4 =$ [nombre ex1-a court]\n\nb) $\\dfrac{2}{3}',
          'b) $\\dfrac{2}{3}',
        ),
        'fiche',
        '(donne la fraction irréductible)\n',
        '(donne la fraction irréductible)\n\na) $5 + 3 \\times 4 =$ [nombre ex1-a court]\n\na2) $2 \\times 7 - 4 =$ [nombre ex1-e court]\n',
      );
      const inserted = edit(moved, 'corrige', 'ex1-b = 5/6\n', 'ex1-b = 5/6\nex1-e = 10\n');
      const before = formOf(m01).questions;
      const after = formOf(inserted).questions;
      assert.deepStrictEqual(after.map((q) => q.ref).slice(0, 4), [
        'M01-f1-ex1-b',
        'M01-f1-ex1-a',
        'M01-f1-ex1-e',
        'M01-f1-ex1-c',
      ]);
      for (const q of before) {
        const now = after.find((x) => x.ref === q.ref)!;
        assert.strictEqual(now.label, q.label, q.ref);
        for (const value of ['17', '5/6', '-3 ; -1 ; 2', '26', 'x']) {
          assert.strictEqual(gradeAnswer(now, value), gradeAnswer(q, value), `${q.ref} ${value}`);
        }
      }
      assert.strictEqual(
        gradeAnswer(
          after.find((q) => q.ref === 'M01-f1-ex1-e')!,
          '10',
        ),
        true,
      );
      assert.deepStrictEqual(problems(inserted), []);
    });
  });

  describe('ce qui part vers le navigateur et le PDF', function () {
    const session = { id: 1, kind: 'new', step: 'worksheet' } as StudySessionRow;
    const content = { code: 'H01', title: '', subject: 'histoire', subjectName: '' } as never;

    for (const code of ['M01', 'F09', 'H01', 'S16']) {
      it(`${code} : la feuille ne porte aucune réponse, option, cible ni critère`, () => {
        const chapter = example(code);
        const form = formOf(chapter);
        const sent = JSON.stringify(
          serialize(
            session,
            content,
            0,
            null,
            { ...form, number: 1, attempt: 1, answers: {}, locked: [] },
            null,
            null,
          ).worksheet,
        );
        const doc = readAnswerKey(path.join(write(chapter), 'corrige.md'))!;
        const entries = doc.sheets.flatMap((s) => s.exercises.flatMap((e) => e.entries));
        for (const entry of entries) {
          for (const c of entry.criteria) {
            assert.ok(!sent.includes(c.text.slice(0, 30)), `${entry.id} : critère envoyé`);
          }
          if (entry.target) {
            assert.ok(!sent.includes(entry.target), `${entry.id} : cible envoyée`);
          }
        }
        for (const sheet of doc.sheets) {
          for (const e of sheet.exercises) {
            const explanation = e.explanation.split('\n')[0].slice(0, 30);
            assert.ok(!explanation || !sent.includes(explanation), `explication envoyée`);
          }
        }
        assert.doesNotMatch(sent, /"(expected|correct|entry|target|optionNames|listItems)"/);
        assert.doesNotMatch(sent, /data-mark|data-id|ex\d+-[a-z]+\]/);
      });
    }

    const views = (chapter: Chapter) =>
      serialize(
        session,
        content,
        0,
        null,
        { ...formOf(chapter), number: 1, attempt: 1, answers: {}, locked: [] },
        null,
        null,
      ).worksheet!.questions;

    it('donne à chaque champ la largeur de sa taille, rien dans une cellule', () => {
      const h01 = views(example('H01'));
      const width = (id: string) => h01.find((q) => q.ref === `H01-f1-${id}`)!.width;
      assert.deepStrictEqual([width('ex1-a'), width('ex3-a'), width('ex3-b')], [6, 10, 20]);
      const f09 = views(example('F09'));
      assert.strictEqual(f09.find((q) => q.ref === 'F09-f1-ex2-a')!.width, undefined);
      const cell = views({
        code: 'M07',
        worksheet: 1,
        fiche:
          '---\ntitre: Essai\nduree: 15 min\n---\n\n## Exercice 1 : Essai\n\n| Nombre | Carré |\n|---|---|\n| a) $3$ | [expression ex1-a] |\n',
        corrige:
          '# Feuille 1\n\n## Exercice 1\n\n::: correction\nex1-a = $3^2$\n:::\n\n::: erreurs-frequentes\n- Rien.\n:::\n',
      });
      assert.deepStrictEqual(
        [cell[0].math, cell[0].width],
        [true, undefined],
        'un champ mathématique dans une cellule prend la largeur de sa colonne',
      );
    });

    it('ne tire rien du corrigé : allonger ou ajouter une forme ne change pas la feuille', () => {
      const h01 = example('H01');
      const longer = edit(
        h01,
        'corrige',
        'ex3-a = armistice {article, presque}',
        'ex3-a = armistice du 11 novembre 1918 | armistice {article, presque}',
      );
      assert.deepStrictEqual(views(longer), views(h01));
      assert.strictEqual(formOf(longer).html, formOf(h01).html);
    });

    it('envoie « formule » avec la question qui le déclare', () => {
      const s16 = views(example('S16'));
      assert.strictEqual(s16.find((q) => q.ref === 'S16-f2-ex1-b')!.formula, true);
      assert.strictEqual(s16.find((q) => q.ref === 'S16-f2-ex1-a')!.formula, undefined);
    });

    it('la feuille corrigée : l’explication sous chaque exercice, sans bloc de correction', () => {
      const { html } = corrected(example('H01'), false);
      const shown = html.replace(/ data-q="[^"]*"/g, '');
      assert.doesNotMatch(shown, /ex\d+-[a-z]|Attendu|hors note|::: correction/);
      // la feuille elle-même : ses titres, ses champs
      assert.match(html, /<h2>Exercice 2(&#160;| ): Vrai ou faux(&#160;| )\?<\/h2>/);
      assert.match(html, /data-q="H01-f1-ex2-a"/);
      // l'explication de l'exercice 1 avant le titre de l'exercice 2
      const box = html.indexOf('Corrigé de l’exercice 1');
      assert.ok(box > html.indexOf('data-q="H01-f1-ex1-b"'));
      assert.ok(box < html.indexOf('<h2>Exercice 2'));
      assert.match(html, /Corrigé de l’exercice 3<\/h3>[\s\S]*Réponse modèle/);
      // en fin de feuille : les erreurs fréquentes, puis « Pour le parent »
      const errors = html.indexOf('class="box piege erreurs-frequentes"');
      const parent = html.indexOf('class="box astuce pour-le-parent"');
      assert.ok(errors > html.indexOf('Corrigé de l’exercice 3'));
      assert.ok(parent > errors);
    });

    it('la feuille corrigée de l’élève n’a pas « Pour le parent »', () => {
      const { html } = corrected(example('H01'), true);
      assert.doesNotMatch(html, /Pour le parent|décrire d’abord/);
      assert.match(html, /Erreurs fréquentes à surveiller/);
    });

    it('ce qui précède le premier exercice s’affiche en tête ; une explication vide, sans encadré', () => {
      const chapter = edit(
        edit(
          example('M01'),
          'corrige',
          '# Feuille 1\n',
          '# Feuille 1\n\nRelis bien les priorités.\n',
        ),
        'corrige',
        'a) $30 - 2 \\times 10 \\div 5 = 30 - 4 = 26$\n',
        '',
      );
      const { html } = corrected(chapter, true);
      assert.match(html, /^<div class="corrige-intro"><p>Relis bien les priorités.<\/p>/);
      assert.match(html, /Corrigé de l’exercice 1/);
      assert.doesNotMatch(html, /Corrigé de l’exercice 2/);
      assert.match(html, /Corrigé de l’exercice 3/);
    });

    it('la réponse attendue : la première forme, selon le format, et rien d’autre', () => {
      const { expected } = corrected(example('M01'), true);
      // nombre, sans l'unité ; fraction telle qu'écrite ; liste jointe par « ; »
      assert.deepStrictEqual(expected['M01-f1-ex1-a'], { html: '17' });
      assert.deepStrictEqual(expected['M01-f1-ex1-b'], { html: '5/6' });
      assert.deepStrictEqual(expected['M01-f1-ex1-c'], { html: '-3 ; -1 ; 2' });
      assert.deepStrictEqual(expected['M01-f1-ex3-c'], { html: '10' });
      // expression : en formule, lisible au lecteur d'écran (MathML)
      assert.match(expected['M01-f1-ex3-a'].html!, /class="katex"[\s\S]*<math/);
      // choix : le rang de la bonne option (« non »)
      assert.deepStrictEqual(expected['M01-f1-ex3-d'], { options: [1] });
      // zones : rien pour l'élève
      assert.strictEqual(expected['M01-f1-ex2-a'], undefined);
      assert.strictEqual(expected['M01-f1-ex3-e'], undefined);
      assert.doesNotMatch(
        JSON.stringify(expected),
        /dans l|toute écriture|unité|Attendu|attendu|cible|négatif|parenthèse/,
      );
    });

    it('l’adulte lit l’« Attendu » de chaque zone, sans « Accepté » ni « À revoir »', () => {
      const { expected } = corrected(example('M01'), false);
      assert.deepStrictEqual(expected['M01-f1-ex3-e'], {
        attendu:
          "le carré d'un nombre n'est jamais <strong>négatif</strong>, donc aucun nombre n'a pour carré −9.",
      });
      // un calcul : ses critères, jamais sa cible
      assert.match(expected['M01-f1-ex2-a'].attendu!, /^des étapes exactes qui calculent/);
      assert.doesNotMatch(
        JSON.stringify(expected),
        /Accepté|À revoir|regroupées|racine d|cible|\\div/,
      );
      // les champs et les choix ne changent pas
      assert.deepStrictEqual(expected['M01-f1-ex1-a'], { html: '17' });
      assert.deepStrictEqual(expected['M01-f1-ex3-d'], { options: [1] });
    });

    it('une forme de texte s’affiche telle qu’écrite, échappée', () => {
      const chapter = {
        code: 'H07',
        worksheet: 1 as const,
        fiche: `---\ntitre: Essai\nduree: 15 min\n---\n\n## Exercice 1 : Essai\n\na) Gaz : [texte ex1-a moyen formule]\n`,
        corrige: `# Feuille 1\n\n## Exercice 1\n\n::: correction\nex1-a = CO₂ <b> | CO2\n:::\n\n::: erreurs-frequentes\n- Rien.\n:::\n`,
      };
      assert.deepStrictEqual(corrected(chapter, true).expected['H07-f1-ex1-a'], {
        html: 'CO₂ &lt;b&gt;',
      });
    });

    it('l’IA reçoit l’énoncé, l’entrée de sa zone, l’explication et les erreurs fréquentes', () => {
      const chapter = example('H01');
      const dir = write(chapter);
      const key = keySheetOf(readAnswerKey(path.join(dir, 'corrige.md')), 1)!;
      const zone = zoneForAi(chapter.fiche, key, question(chapter, 'ex3-d'))!;
      assert.match(zone.statement, /Accord qui met fin aux combats : \[\.\.\.\]/);
      assert.match(zone.statement, /○ la guerre de position ○ la guerre totale/);
      assert.match(zone.statement, /\[zone de rédaction\]/);
      // ni l'identifiant d'une question, ni la taille d'un champ
      assert.doesNotMatch(zone.statement, /ex\d+-[a-z]|moyen|long\]/);
      assert.match(zone.answerKey, /Attendu : un élément visible sur la photo/);
      assert.match(zone.answerKey, /Réponse modèle/);
      assert.match(zone.answerKey, /Erreurs fréquentes à surveiller/);
      assert.doesNotMatch(
        zone.answerKey,
        /Pour le parent|décrire d’abord|armistice \{|Allemagne \{|1914\*\*\./,
      );
      const m01 = example('M01');
      const calc = zoneForAi(
        m01.fiche,
        keySheetOf(readAnswerKey(path.join(write(m01), 'corrige.md')), 1)!,
        question(m01, 'ex2-a'),
      )!;
      assert.match(calc.answerKey, /Cible : \$30 - 2 \\times \(4 \+ 6\) \\div 5\$/);
      assert.match(calc.answerKey, /Sans calculatrice\./);
      assert.match(calc.statement, /^## Exercice 2 : Détailler un calcul/);
    });
  });

  describe('la correction, format par format', function () {
    it('nombre : en valeur, l’unité seulement si l’entrée la déclare', () => {
      const plain = single('nombre', '17');
      assert.deepStrictEqual(
        ['17', '17,0', '17 €'].map((v) => gradeAnswer(plain, v)),
        [true, true, false],
      );
      assert.strictEqual(gradeAnswer(single('nombre', '17 {unité €}', 'H07', ' €'), '17 €'), true);
    });

    it('nombre : une tolérance et une unité', () => {
      const q = single('nombre', '120 {±2, unité bpm}', 'S16', ' bpm');
      assert.deepStrictEqual(
        ['118', '122', '120 bpm', '123'].map((v) => gradeAnswer(q, v)),
        [true, true, true, false],
      );
    });

    it('nombre : une tolérance écrite avec une virgule', () => {
      const q = single('nombre', '12 {±0,5, unité cm}', 'S16', ' cm');
      assert.deepStrictEqual(q.entry?.options.unknown, []);
      assert.deepStrictEqual(
        ['11,5', '12,5 cm', '12,6'].map((v) => gradeAnswer(q, v)),
        [true, true, false],
      );
    });

    it('expression : l’unité recopiée avec {unité}', () => {
      const q = single('expression', '$6\\sqrt{5}$ {unité cm}', 'M04', ' cm');
      assert.deepStrictEqual(
        ['6√5 cm', '6\\sqrt{5}', '6√6 cm'].map((v) => gradeAnswer(q, v)),
        [true, true, false],
      );
    });

    it('texte : un intervalle, aux espaces près autour des crochets', () => {
      const q = single('texte', '[-2 ; 5]', 'M02');
      assert.deepStrictEqual(
        ['[ -2 ; 5]', '[-2 ; 5 ]', '[-2;5]', '[-2 ; 5['].map((v) => gradeAnswer(q, v)),
        [true, true, true, false],
      );
      assert.strictEqual(gradeAnswer(single('texte', ']-∞ ; 3[', 'M02'), '] -∞ ; 3 ['), true);
    });

    it('texte : du code, aux espaces et aux guillemets près', () => {
      assert.strictEqual(gradeAnswer(single('texte', 'n = n + 1', 'N01'), 'n=n+1'), true);
      assert.strictEqual(gradeAnswer(single('texte', 'n != 0', 'N01'), 'n!=0'), true);
      const print = single('texte', 'print("Bonjour")', 'N01');
      assert.deepStrictEqual(
        ["print('Bonjour')", 'print( "Bonjour" )', 'print("Bonsoir")'].map((v) =>
          gradeAnswer(print, v),
        ),
        [true, true, false],
      );
      assert.strictEqual(gradeAnswer(single('texte', 'l’eau', 'F09'), "l'eau"), true);
      assert.strictEqual(gradeAnswer(single('texte', 'l’eau', 'F09'), 'leau'), false);
    });

    it('fraction : telle qu’écrite', () => {
      const q = single('fraction', '5/6');
      assert.deepStrictEqual(
        ['5/6', '10/12'].map((v) => gradeAnswer(q, v)),
        [true, false],
      );
    });

    it('expression : la même écriture, ou toute écriture avec {toute écriture}', () => {
      const any = single('expression', '$4x-3$ {toute écriture}', 'M01');
      const same = single('expression', '$4x-3$', 'M01');
      assert.deepStrictEqual(
        ['-3+4x', '4(x-1)+1'].map((v) => [gradeAnswer(any, v), gradeAnswer(same, v)]),
        [
          [true, true],
          [true, false],
        ],
      );
      assert.strictEqual(any.math, true);
    });

    it('texte : exact sans option, l’article avec {article}, « Presque ! » avec {presque}', () => {
      const exact = single('texte', 'armistice');
      const loose = single('texte', 'armistice {article, presque}');
      assert.strictEqual(gradeAnswer(exact, 'l’armistice'), false);
      assert.strictEqual(gradeAnswer(loose, 'l’armistice'), true);
      assert.strictEqual(nearMissHint(loose, 'armistise'), 'Presque ! Vérifie l’orthographe.');
      assert.strictEqual(nearMissHint(exact, 'armistise'), null);
    });

    it('texte : les accents comptent, avec la remarque d’office, dans toutes les matières', () => {
      for (const code of ['F09', 'H01', 'M01']) {
        const q = single('texte', 'tranchée | tranchées', code);
        assert.strictEqual(gradeAnswer(q, 'tranchees'), false);
        assert.strictEqual(nearMissHint(q, 'tranchees'), 'Presque ! Vérifie les accents.');
        assert.strictEqual(gradeAnswer(q, 'Tranchée'), true);
      }
      assert.strictEqual(gradeAnswer(single('texte', 'État'), 'Etat'), true);
      assert.strictEqual(
        nearMissHint(single('texte', 'où', 'F09'), 'ou'),
        'Presque ! Vérifie les accents.',
      );
      assert.strictEqual(nearMissHint(single('texte', 'où {accents}', 'F09'), 'ou'), null);
      assert.strictEqual(gradeAnswer(single('texte', 'où {accents}', 'F09'), 'ou'), false);
      assert.strictEqual(nearMissHint(single('texte', 'à', 'F09'), 'a'), null);
    });

    it('texte : {casse}', () => {
      const q = single('texte', 'CO₂ {casse}', 'S16');
      assert.deepStrictEqual(
        [gradeAnswer(q, 'CO₂'), gradeAnswer(q, 'co₂'), nearMissHint(q, 'co₂')],
        [true, false, null],
      );
    });

    it('texte : un chiffre en indice s’écrit aussi normalement, jamais en exposant', () => {
      const q = single('texte formule', 'CO₂ {casse}', 'S16');
      assert.strictEqual(q.formula, true);
      assert.deepStrictEqual(
        [
          gradeAnswer(q, 'CO2'),
          gradeAnswer(single('texte', 'CO₂ {casse}', 'S16'), 'CO2'),
          gradeAnswer(q, 'CO²'),
        ],
        [true, true, false],
      );
    });

    it('liste : dans l’ordre, avec les articles', () => {
      const q = single('liste', "charbon ; acier {dans l'ordre, article}");
      assert.deepStrictEqual(
        [
          'charbon et acier',
          'le charbon, l’acier',
          'du charbon et de l’acier',
          'acier et charbon',
        ].map((v) => gradeAnswer(q, v)),
        [true, true, true, false],
      );
    });

    it('liste : sans ordre, chaque élément une fois', () => {
      const q = single('liste', 'États-Unis ; Royaume-Uni {sans ordre, article}');
      assert.deepStrictEqual(
        ['Royaume-Uni et États-Unis', 'États-Unis', 'États-Unis ; États-Unis'].map((v) =>
          gradeAnswer(q, v),
        ),
        [true, false, false],
      );
      assert.strictEqual(gradeAnswer(q, 'Royaume-Uni et Etats-Unis'), true);
    });

    it('liste : les séparateurs', () => {
      assert.deepStrictEqual(splitList('1,5 ; 2'), ['1,5', '2']);
      assert.deepStrictEqual(splitList('1,5, 2'), ['1,5', '2']);
      assert.deepStrictEqual(splitList('3,2'), ['3,2']);
      assert.deepStrictEqual(splitList('3, 2'), ['3', '2']);
      assert.deepStrictEqual(splitList('Sciences et techniques ; Arts'), [
        'Sciences et techniques',
        'Arts',
      ]);
      const numbers = single('liste', "-3 ; -1 ; 2 {dans l'ordre}", 'M01');
      assert.strictEqual(gradeAnswer(numbers, '−3 ; −1 ; 2'), true);
      assert.strictEqual(gradeAnswer(numbers, '-3, -1, 2'), true);
    });

    it('choix : la bonne option par son nom', () => {
      const q = question(example('H01'), 'ex2-a');
      assert.deepStrictEqual(
        [gradeAnswer(q, [1]), gradeAnswer(q, [0]), gradeAnswer(q, [0, 1])],
        [true, false, false],
      );
      assert.strictEqual(q.single, true);
    });

    it('calcul : la cible du corrigé, la règle ligne par ligne', () => {
      const q = question(example('M01'), 'ex2-a');
      const grade = (answer: string) => gradeCalcAgainst(calcTargetOf(q), answer);
      assert.deepStrictEqual(grade('30 − 2 × 10 ÷ 5 = 30 − 4 = 26'), {
        correct: true,
        feedback: null,
      });
      assert.deepStrictEqual(grade('26'), {
        correct: false,
        feedback: 'Écris les étapes de ton calcul, pas seulement le résultat.',
      });
      assert.deepStrictEqual(grade('30 − 2 × 10 ÷ 5 = 28 × 10 ÷ 5'), {
        correct: false,
        feedback: 'La ligne « 30 − 2 × 10 ÷ 5 = 28 × 10 ÷ 5 » est fausse : vérifie-la.',
      });
      assert.strictEqual(grade('4 + 6 = 10\n2 × 10 = 20'), null);
    });

    it('calcul : une cible d’une seule opération', () => {
      const chapter: Chapter = {
        code: 'P03',
        worksheet: 1,
        fiche:
          '---\ntitre: Essai\nduree: 15 min\n---\n\n## Exercice 1 : Essai\n\nCalcule $0{,}8 \\times 250$.\n\n[calcul ex1-a 2 lignes]\n',
        corrige:
          '# Feuille 1\n\n## Exercice 1\n\n::: correction\nex1-a cible $0{,}8 \\times 250$\n  Attendu : le produit.\n  À revoir : une addition.\n:::\n\n::: erreurs-frequentes\n- Rien.\n:::\n',
      };
      const q = question(chapter, 'ex1-a');
      const grade = (answer: string) => gradeCalcAgainst(calcTargetOf(q), answer);
      assert.deepStrictEqual(grade('0,8 × 250 = 200'), { correct: true, feedback: null });
      assert.deepStrictEqual(grade('200'), {
        correct: false,
        feedback: 'Écris le calcul, puis son résultat.',
      });
      assert.deepStrictEqual(problems(chapter), []);
    });

    it('calcul : sans cible, l’IA corrige ; la cible ne se déduit jamais de l’énoncé', () => {
      const q = question(example('S16'), 'ex3-a');
      assert.strictEqual(calcTargetOf(q), null);
    });
  });

  describe('l’aide', function () {
    it('l’indice d’une question remplace celui de l’exercice, pour elle seule', () => {
      const form = formOf(example('M01'));
      const q = (id: string) => form.questions.find((x) => x.ref === `M01-f1-${id}`)!;
      const hints = hintsOf(form, [q('ex1-a'), q('ex1-b'), q('ex1-c')], {}, 1);
      assert.deepStrictEqual(hints, {
        questions: {
          'M01-f1-ex1-c':
            'Place les nombres sur une droite graduée : le plus petit est le plus à gauche.',
        },
        exercises: { 1: 'Commence par les × et les ÷, puis les + et les −.' },
      });
      const second = hintsOf(form, [q('ex1-a')], {}, 2);
      assert.deepStrictEqual(second, {
        questions: {},
        exercises: { 1: "Dans a), calcule d'abord 3×4." },
      });
    });

    it('un retour de la correction passe avant l’indice', () => {
      const form = formOf(example('M01'));
      const [a, b] = form.questions;
      assert.deepStrictEqual(hintsOf(form, [a, b], { [a.ref]: 'Presque !' }, 1), {
        questions: {},
        exercises: { 1: 'Commence par les × et les ÷, puis les + et les −.' },
      });
      assert.match(hintOf(form.questions[3]), /Écris chaque étape/);
    });
  });

  describe('les vérifications 1 à 17, chacune avec son cas', function () {
    const m01 = example('M01');
    const f09 = example('F09');
    const h01 = example('H01');
    const s16 = example('S16');

    it('1 : une forme que l’entrée accepte déjà par une autre', () => {
      // « tranchees » ne diffère que par ses accents de « tranchées », pas de « tranchée »
      const c = edit(
        h01,
        'corrige',
        'ex3-a = armistice {article, presque}',
        'ex3-a = tranchée | tranchées | tranchees',
      );
      const p = has(problems(c), 1, 'H01-f1-ex3-a', lineOf(c.corrige, 'ex3-a = '));
      assert.match(p.detail, /tranchees/);
      has(problems(edit(m01, 'corrige', 'ex1-a = 17', 'ex1-a = 17 | 17,0')), 1, 'M01-f1-ex1-a');
      has(
        problems(edit(m01, 'corrige', 'ex3-c = 10 {unité €}', 'ex3-c = 10 | 10 € {unité €}')),
        1,
        'M01-f1-ex3-c',
      );
      has(
        problems(edit(s16, 'corrige', 'ex1-b = CO₂ {casse}', 'ex1-b = CO2 | CO₂ {casse}')),
        1,
        'S16-f2-ex1-b',
      );
    });

    it('2 : une zone qui ne suit pas une phrase', () => {
      const c = edit(
        edit(
          h01,
          'fiche',
          '[image tranchee.jpg 70mm]\n',
          '[image tranchee.jpg 70mm]\n\n[rédaction ex3-f 2 lignes]\n',
        ),
        'corrige',
        'ex3-d\n',
        'ex3-f\n  Attendu : ce que montre la photo.\nex3-d\n',
      );
      const p = has(problems(c), 2, 'H01-f1-ex3-f', lineOf(c.fiche, '[rédaction ex3-f'));
      assert.strictEqual(p.detail, 'zone sous une image');
      assert.strictEqual(p.error, false);
    });

    it('3 : une zone sans « Attendu », un calcul sans « À revoir »', () => {
      const c = edit(h01, 'corrige', '  Attendu : la guerre commence en **1914**.\n', '');
      has(problems(c), 3, 'H01-f1-ex2-b', lineOf(c.corrige, 'ex2-b'));
      has(
        problems(edit(m01, 'corrige', '  À revoir : commencer par 30 − 2 = 28.\n', '')),
        3,
        'M01-f1-ex2-a',
      );
    });

    it('4 : deux questions au même libellé', () => {
      const c = edit(f09, 'fiche', 'aller.', '[texte ex1-g court] aller.');
      const fixed = edit(
        c,
        'corrige',
        'ex1-f = où {accents}\n',
        'ex1-f = où {accents}\nex1-g = ou\n',
      );
      has(
        problems(
          edit(
            fixed,
            'fiche',
            'Il ne sait pas [texte ex1-f court]',
            'Il ne sait pas [texte ex1-f court]',
          ),
        ),
        4,
        'F09-f1-ex1-g',
      );
    });

    it('5 : une longueur demandée plus grande que la zone', () => {
      const c = edit(f09, 'fiche', 'Rédige les quatre premières lignes', 'Rédige 6 lignes');
      has(problems(c), 5, 'F09-f1-ex3-c', lineOf(c.fiche, '[rédaction ex3-c'));
    });

    it('6 : deux paragraphes d’un modèle sans ligne vide', () => {
      const c = edit(f09, 'corrige', 'une couverture.*\n\n*Sous', 'une couverture.*\n*Sous');
      has(problems(c), 6, 'F09-f1-ex3');
    });

    it('7 : un exemple qui n’a pas la forme des réponses', () => {
      const c = edit(h01, 'fiche', '[exemple=E]', '[exemple=début]');
      has(problems(c), 7, 'H01-f1-ex1', lineOf(c.fiche, '[exemple=début]'));
    });

    it('8 : un choix multiple sans consigne qui le dise', () => {
      const c = edit(s16, 'fiche', 'Coche **les deux** grandeurs', 'Coche la grandeur');
      has(problems(c), 8, 'S16-f2-ex2-a', lineOf(c.fiche, '[choix-multiple'));
    });

    it('9 : une option inconnue, une liste sans ordre, une cible avec une lettre, une tolérance sans figure', () => {
      const unknown = edit(h01, 'corrige', '{article, presque}', '{article, sens}');
      has(problems(unknown), 9, 'H01-f1-ex3-a', lineOf(unknown.corrige, 'ex3-a = '));
      const order = edit(h01, 'corrige', '{sans ordre, article}', '{article}');
      has(problems(order), 9, 'H01-f1-ex3-b', lineOf(order.corrige, 'ex3-b = '));
      const letter = edit(
        edit(
          m01,
          'corrige',
          'ex2-a cible $30 - 2 \\times (4 + 6) \\div 5$',
          'ex2-a cible $2x + 1$',
        ),
        'fiche',
        'a) $30 - 2',
        'a) $2x + 1$ puis $30 - 2',
      );
      has(problems(letter), 9, 'M01-f1-ex2-a');
      has(problems(edit(m01, 'corrige', 'ex1-a = 17', 'ex1-a = 17 {±1}')), 9, 'M01-f1-ex1-a');
      has(problems(edit(m01, 'corrige', 'ex3-d = non', 'ex3-d = non {casse}')), 9, 'M01-f1-ex3-d');
      assert.ok(problems(letter).find((p) => p.check === 9)!.error);
    });

    it('10 : une première cellule d’en-tête vide', () => {
      const c = edit(f09, 'fiche', '| Phrase | COD | COI |', '| | COD | COI |');
      has(problems(c), 10, 'F09-f1-ex2', lineOf(c.fiche, '| | COD'));
    });

    it('11 : la syntaxe de la fiche', () => {
      const dot = edit(h01, 'fiche', '[choix ex2-a] ○ | ○ |', '[choix ex2-a] ○ | ● |');
      has(problems(dot), 11, 'H01-f1', lineOf(dot.fiche, '● |'));
      const cases: [string, string, string][] = [
        ['[nombre ex1-a court]', '[nombres ex1-a court]', 'M01-f1-ex1-a'],
        ['[nombre ex1-a court]', '[nombre ex1a court]', 'M01-f1'],
        ['[nombre ex1-a court]', '[nombre ex1-a court]{±1}', 'M01-f1-ex1-a'],
        ['[nombre ex1-a court]', '[...=17]', 'M01-f1'],
        ['[calcul ex2-a 2 lignes]', '[calcul ex2-a]', 'M01-f1-ex2-a'],
        ['[nombre ex2-b court]', '[nombre ex1-a court]', 'M01-f1-ex1-a'],
        // la taille : obligatoire hors tableau, connue, jamais dans une cellule ; « formule »
        // en dernier, sur un format qui l'admet
        ['[nombre ex1-a court]', '[nombre ex1-a]', 'M01-f1-ex1-a'],
        ['[nombre ex1-a court]', '[nombre ex1-a grand]', 'M01-f1-ex1-a'],
        ['[nombre ex1-a court]', '[nombre ex1-a court formule]', 'M01-f1-ex1-a'],
        ['[liste ex1-c moyen]', '[liste ex1-c formule moyen]', 'M01-f1-ex1-c'],
        ['○ oui ○ non', '☐ oui ☐ non', 'M01-f1'],
        ['[choix ex3-d] ○ oui ○ non', '[choix ex3-d] ○ oui', 'M01-f1-ex3-d'],
        ['[choix ex3-d] ○ oui ○ non', '[choix ex3-d] ○ oui ○ oui', 'M01-f1-ex3-d'],
        ['duree: 15 min', 'duree: 15 min\nniveau: 3ème', 'M01-f1'],
        ['calculatrice: non', 'calculatrice: peut-être', 'M01-f1'],
        ['## Exercice 2 :', '## Exercice 4 :', 'M01-f1'],
        // le ⭐ est réservé aux étoiles gagnées, le type brevet se marque 🎓
        ['## Exercice 3 🎓 :', '## Exercice 3 ⭐ :', 'M01-f1'],
        [
          'Explique pourquoi.\n\n[rédaction ex3-e 2 lignes]',
          'Explique pourquoi. [rédaction ex3-e 2 lignes]',
          'M01-f1-ex3-e',
        ],
        ['::: indice ex1-c', '::: explication', 'M01-f1'],
      ];
      for (const [from, to, ref] of cases) {
        const list = problems(edit(m01, 'fiche', from, to));
        const p = has(list, 11, ref);
        assert.ok(p.error, `${to} : une erreur`);
      }
      const cell = edit(h01, 'fiche', '[rédaction ex2-b 1 ligne]', '[rédaction ex2-b 2 lignes]');
      has(problems(cell), 11, 'H01-f1-ex2-b', lineOf(cell.fiche, 'ex2-b'));
      const sized = edit(
        f09,
        'fiche',
        '[choix ex2-a] ○ | ○ |',
        '[choix ex2-a] ○ | [texte ex2-c court] |',
      );
      has(problems(sized), 11, 'F09-f1-ex2-c', lineOf(sized.fiche, 'ex2-c'));
      // un champ d'une cellule, sans taille, est juste ; « formule » s'y écrit seul
      const bare = edit(
        edit(f09, 'fiche', '[choix ex2-a] ○ | ○ |', '[choix ex2-a] ○ | [texte ex2-c formule] |'),
        'corrige',
        'ex2-b = COI\n',
        'ex2-b = COI\nex2-c = CO₂\n',
      );
      assert.deepStrictEqual(
        problems(bare).filter((p) => p.ref === 'F09-f1-ex2-c'),
        [],
      );
    });

    it('12 : une question sans entrée, une entrée sans question', () => {
      const missing = edit(h01, 'corrige', 'ex1-b = A\n', '');
      has(problems(missing), 12, 'H01-f1-ex1-b', lineOf(missing.fiche, '[texte ex1-b'));
      const extra = edit(h01, 'corrige', 'ex1-b = A\n', 'ex1-b = A\nex1-c = E\n');
      has(problems(extra), 12, 'H01-f1-ex1-c', lineOf(extra.corrige, 'ex1-c = E'));
      const elsewhere = edit(
        edit(h01, 'corrige', 'ex1-b = A\n', ''),
        'corrige',
        'ex2-a = Faux\n',
        'ex2-a = Faux\nex1-b = A\n',
      );
      has(problems(elsewhere), 12, 'H01-f1-ex1-b');
      has(
        problems(edit(h01, 'corrige', 'ex1-b = A\n', 'ex1-b = A\nex1-b = B\n')),
        12,
        'H01-f1-ex1-b',
      );
      has(problems(edit(h01, 'corrige', 'ex1-b = A\n', 'ex1-b = A\nla lettre A\n')), 12, 'H01-f1');
      has(
        problems(edit(h01, 'corrige', 'ex1-b = A\n', 'ex1-b = A\n  Attendu : la lettre.\n')),
        12,
        'H01-f1-ex1-b',
      );
    });

    it('13 : une entrée qui ne correspond pas au format', () => {
      const word = edit(m01, 'corrige', 'ex1-a = 17', 'ex1-a = deux');
      has(problems(word), 13, 'M01-f1-ex1-a', lineOf(word.corrige, 'ex1-a = deux'));
      const option = edit(h01, 'corrige', 'ex2-a = Faux', 'ex2-a = Peut-être');
      const p = has(problems(option), 13, 'H01-f1-ex2-a', lineOf(option.corrige, 'Peut-être'));
      assert.match(p.detail, /Vrai, Faux/);
      has(problems(edit(m01, 'corrige', 'ex1-b = 5/6', 'ex1-b = 0,83 | 5/6')), 13, 'M01-f1-ex1-b');
      has(
        problems(edit(m01, 'corrige', 'ex3-a = $x^2+7x+12$', 'ex3-a = $x^2+$')),
        13,
        'M01-f1-ex3-a',
      );
      has(problems(edit(m01, 'corrige', 'ex3-d = non', 'ex3-d = oui ; non')), 13, 'M01-f1-ex3-d');
      has(problems(edit(h01, 'corrige', 'ex2-d hors note', 'ex2-d = Vrai')), 13, 'H01-f1-ex2-d');
      // un indice ou un exposant exige « formule » sur son champ
      const co2 = edit(
        edit(s16, 'fiche', '[texte ex1-b court formule]', '[texte ex1-b court]'),
        'corrige',
        'ex1-b = CO₂ {casse}',
        'ex1-b = CO₂',
      );
      const scripted = has(problems(co2), 13, 'S16-f2-ex1-b', lineOf(co2.corrige, 'ex1-b ='));
      assert.match(scripted.detail, /formule/);
      assert.deepStrictEqual(
        problems(s16).filter((x) => x.check === 13),
        [],
        'avec « formule », CO₂ est une forme juste',
      );
    });

    it('14 : un indice qui donne une réponse, ou qui vise une autre question', () => {
      const c = edit(m01, 'fiche', 'Place les nombres', 'Écris -3 ; -1 ; 2, ou place les nombres');
      has(problems(c), 14, 'M01-f1-ex1-c', lineOf(c.fiche, '::: indice ex1-c'));
      const exercise = edit(m01, 'fiche', 'Dans a), calcule', 'Le résultat est 17 : calcule');
      has(problems(exercise), 14, 'M01-f1-ex1', lineOf(exercise.fiche, '::: indice'));
      has(problems(edit(m01, 'fiche', '::: indice ex1-c', '::: indice ex2-b')), 14, 'M01-f1-ex2-b');
      const option = edit(
        edit(
          m01,
          'fiche',
          '4\\. Le nombre',
          '::: indice ex3-d\nRéponds non si un carré est négatif.\n:::\n\n4\\. Le nombre',
        ),
        'fiche',
        'x',
        'x',
      );
      has(problems(option), 14, 'M01-f1-ex3-d');
    });

    it('15 : la structure du corrigé', () => {
      const titled = edit(f09, 'corrige', '## Exercice 2\n', '## Exercice 2 : Le vocabulaire\n');
      has(problems(titled), 15, 'F09-f1-ex2', lineOf(titled.corrige, 'Le vocabulaire'));
      has(
        problems(
          edit(f09, 'corrige', '# Feuille 1\n', '---\ntitre: Les homophones\n---\n\n# Feuille 1\n'),
        ),
        15,
        'F09',
      );
      has(problems(edit(f09, 'corrige', '# Feuille 1', '# Feuille 2')), 15, 'F09-f1');
      has(problems(edit(f09, 'corrige', '::: erreurs-frequentes\n', '::: piege\n')), 15, 'F09-f1');
      const missing = edit(
        edit(m01, 'corrige', '## Exercice 3\n', ''),
        'corrige',
        '::: correction\nex3-a',
        'ex3-a',
      );
      has(problems(missing), 15, 'M01-f1-ex3');
    });

    it('16 : une unité imprimée sans {unité}', () => {
      const c = edit(m01, 'corrige', 'ex3-c = 10 {unité €}', 'ex3-c = 10');
      const p = has(problems(c), 16, 'M01-f1-ex3-c', lineOf(c.fiche, '[nombre ex3-c'));
      assert.strictEqual(p.error, false);
    });

    it('17 : une cible absente de l’énoncé, une unité qui n’est pas celle imprimée', () => {
      const target = edit(m01, 'corrige', '\\div 5$\n', '\\div 2$\n');
      has(problems(target), 17, 'M01-f1-ex2-a', lineOf(target.corrige, 'cible'));
      const mm = edit(
        edit(s16, 'fiche', '[nombre ex3-b moyen] L', '[nombre ex3-b moyen] mm'),
        'corrige',
        '{unité L}',
        '{unité cm}',
      );
      const p = has(problems(mm), 17, 'S16-f2-ex3-b', lineOf(mm.corrige, 'ex3-b ='));
      assert.match(p.detail, /mm/);
      const none = edit(m01, 'fiche', '[nombre ex3-c court] €', '[nombre ex3-c court]');
      const q = has(problems(none), 17, 'M01-f1-ex3-c');
      assert.match(q.detail, /aucune unité/);
      assert.ok(q.error);
    });
  });
});

describe('le corrigé d’un chapitre, tel que le site l’envoie', function () {
  it('ne porte ni bloc de correction, ni critère ; « Pour le parent » pour l’adulte seulement', () => {
    const student = getCorrectedSheet('3eme-2026-2027', 'H01', 2, { forStudent: true })!;
    const adult = getCorrectedSheet('3eme-2026-2027', 'H01', 2, { forStudent: false })!;
    const shown = student.html.replace(/ data-q="[^"]*"/g, '');
    assert.doesNotMatch(shown, /Pour le parent|ex\d+-[a-z]|Attendu|::: correction/);
    assert.match(adult.html, /Pour le parent/);
    assert.doesNotMatch(adult.html, /Attendu|::: correction/);
    // l'« Attendu » des zones part à part, vers l'adulte seulement
    assert.doesNotMatch(JSON.stringify(student.expected), /attendu/);
    assert.ok(Object.values(adult.expected).some((e) => e.attendu));
  });
});
