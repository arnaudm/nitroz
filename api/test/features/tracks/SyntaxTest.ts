import assert from 'assert';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import {
  calcTargetOf,
  gradeCalcAgainst,
  hintOf,
} from '../../../app/features/study-sessions/grading';
import { formOfFiles, statementForAi } from '../../../app/features/tracks/chapters.service';
import { renderFiche } from '../../../app/features/tracks/render';
import type { Question } from '../../../app/features/tracks/worksheet';

// La syntaxe des feuilles (docs/03-specs/format-exercices.md), de la fiche à la correction :
// chaque feuille est écrite avec son corrigé dans un dossier temporaire, puis lue comme le
// site la lit

const dirs: string[] = [];

const chapterFiles = (body: string, key: string, header = '') => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'syntaxe-'));
  dirs.push(dir);
  const file = path.join(dir, 'exercices-1.md');
  fs.writeFileSync(file, `---\ntitre: Essai\nduree: 15 min\n${header}---\n\n${body}`);
  fs.writeFileSync(
    path.join(dir, 'corrige.md'),
    `# Feuille 1\n\n## Exercice 1\n\n::: correction\n${key}\n:::\n\n::: erreurs-frequentes\n- Rien.\n:::\n`,
  );
  return { file, key: path.join(dir, 'corrige.md') };
};

const formOf = (body: string, key: string, code = 'H07', header = '') => {
  const files = chapterFiles(body, key, header);
  return formOfFiles(files.file, files.key, code, 1, 'figures/').form;
};

const zone = (target: string) =>
  formOf(
    `## Exercice 1 : Essai\n\nCalcule la masse : $${target}$.\n\n[calcul ex1-a 1 ligne]\n\n$m =$ [nombre ex1-b court] g\n`,
    `ex1-a cible $${target}$\n  Attendu : le calcul.\n  À revoir : une addition.\nex1-b = 200 {unité g}`,
    'P03',
  ).questions[0];

const grade = (q: Question, answer: string) => gradeCalcAgainst(calcTargetOf(q), answer);

const genericQuestion = (kind: Question['kind']): Question => ({
  ref: 'H01-f2-ex1-a',
  kind,
  required: true,
  label: 'a)',
});

after(() => {
  for (const dir of dirs) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('tracks : la syntaxe des feuilles', function () {
  describe('la cible d’une zone de calcul', function () {
    it('une seule opération : le calcul et son résultat suffisent', () => {
      const q = zone('0{,}8 \\times 250');
      assert.deepStrictEqual(grade(q, '0,8 × 250 = 200'), { correct: true, feedback: null });
      assert.deepStrictEqual(grade(q, '200'), {
        correct: false,
        feedback: 'Écris le calcul, puis son résultat.',
      });
      assert.deepStrictEqual(grade(q, '0,8 × 250'), {
        correct: false,
        feedback: 'Continue le calcul : recopier l’énoncé ne suffit pas.',
      });
    });

    it('une division seule est un calcul ; une fraction de la cible se lit comme au clavier', () => {
      assert.deepStrictEqual(grade(zone('12 \\div 1{,}2'), '12 ÷ 1,2 = 10'), {
        correct: true,
        feedback: null,
      });
      const fractions = zone('\\dfrac{2}{3} + \\dfrac{1}{3} \\times 2');
      assert.deepStrictEqual(grade(fractions, '2/3 + 2/3 = 4/3'), {
        correct: true,
        feedback: null,
      });
      // la cible recopiée au clavier n'est pas une étape
      assert.deepStrictEqual(grade(fractions, '2/3 + 1/3 × 2 = 4/3'), {
        correct: false,
        feedback: 'Écris les étapes entre le calcul de départ et le résultat.',
      });
    });

    it('une cible avec une lettre laisse la zone à l’IA', () => {
      assert.strictEqual(calcTargetOf(zone('2x + 1')), null);
    });
  });

  describe('l’indice d’un exercice', function () {
    const body =
      '## Exercice 1 : Essai\n\nCalcule.\n\n::: indice\nCommence par la parenthèse.\n\n[plus simple]\n\nCalcule d’abord 4 + 6.\n:::\n\na) $30 - 2 \\times (4 + 6)$ = [nombre ex1-a court]\n';

    it('ne part pas avec la feuille, et se garde par niveau', () => {
      const form = formOf(body, 'ex1-a = 10', 'M01');
      assert.doesNotMatch(form.html, /parenthèse|indice/);
      assert.deepStrictEqual(form.hints, {
        1: ['Commence par la parenthèse.', 'Calcule d’abord 4 + 6.'],
      });
    });

    it('donne le premier niveau après le 1er essai, le second ensuite', () => {
      const form = formOf(body, 'ex1-a = 10', 'M01');
      const q = form.questions[0];
      assert.strictEqual(hintOf(q, form.hints[1], 1), 'Commence par la parenthèse.');
      assert.strictEqual(hintOf(q, form.hints[1], 2), 'Calcule d’abord 4 + 6.');
      assert.strictEqual(hintOf(q, form.hints[1], 3), 'Calcule d’abord 4 + 6.');
    });

    it('sans indice, en feuille 2, ne renvoie jamais au cours', () => {
      for (const kind of ['text', 'check', 'calc', 'writing'] as const) {
        assert.doesNotMatch(hintOf(genericQuestion(kind)), /cours|encadré/, kind);
      }
      assert.match(hintOf({ ...genericQuestion('text'), ref: 'H01-f1-ex1-a' }), /fiche de cours/);
    });
  });

  it('[exemple=E] : un champ rempli, qui n’est pas une question', () => {
    const form = formOf(
      '## Exercice 1 : Dater\n\n*Exemple :* août 1914 → [exemple=E]\n\n1\\. février 1916 : [texte ex1-a court]\n',
      'ex1-a = B',
      'H01',
    );
    assert.deepStrictEqual(
      form.questions.map((q) => q.ref),
      ['H01-f1-ex1-a'],
    );
    assert.match(
      form.html,
      /class="exemple"><span class="sr-only">Exemple(?:&#160;|\s): <\/span><span class="valeur">E<\/span>/u,
    );
  });

  it('calculatrice: oui ou non dans l’en-tête ; sans la clé, rien', () => {
    const body = '## Exercice 1 : Essai\n\na) [nombre ex1-a court]\n';
    assert.strictEqual(formOf(body, 'ex1-a = 1', 'M01', 'calculatrice: non\n').calculator, false);
    assert.strictEqual(formOf(body, 'ex1-a = 1', 'M01', 'calculatrice: oui\n').calculator, true);
    assert.strictEqual(formOf(body, 'ex1-a = 1').calculator, null);
  });

  it('lit la taille d’un champ et « formule », jamais dans une cellule', () => {
    const form = formOf(
      '## Exercice 1 : Essai\n\na) Le gaz : [texte ex1-a court formule]\n\nb) Le pays : [texte ex1-b long]\n\n| Mot | Classe |\n|---|---|\n| vite | [texte ex1-c] |\n',
      'ex1-a = CO₂\nex1-b = France {article}\nex1-c = adverbe',
    );
    assert.deepStrictEqual(
      form.questions.map((q) => [q.size, q.formula]),
      [
        ['court', true],
        ['long', undefined],
        [undefined, undefined],
      ],
    );
  });

  it('ne laisse partir vers le navigateur ni réponse, ni taille écrite, ni cible', () => {
    const form = formOf(
      '## Exercice 1 : Essai\n\n1\\. Les deux : [liste ex1-a long]\n\nCalcule $3 \\times 4 + 1$.\n\n[calcul ex1-b 2 lignes formule]\n\n2\\. Paris est : [choix ex1-c] ○ un pays ○ une capitale\n',
      "ex1-a = charbon ; acier {dans l'ordre}\nex1-b cible $3 \\times 4 + 1$\n  Attendu : le calcul.\n  À revoir : une addition.\nex1-c = une capitale",
    );
    assert.doesNotMatch(form.html, /data-size|data-formula|data-mark|data-id|charbon|acier/);
    assert.deepStrictEqual(
      form.questions.map((q) => q.formula),
      [undefined, true, undefined],
    );
  });

  describe('le PDF, depuis la même grammaire', function () {
    const printed = renderFiche(
      chapterFiles(
        '## Exercice 1 : Essai\n\n*Exemple :* 1914 → [exemple=E]\n\n::: indice\nRegarde la date.\n:::\n\n1\\. Les deux : [liste ex1-a long]\n\n2\\. Paris est : [choix ex1-b] ○ un pays ○ une capitale\n\n3\\. Un nombre : [nombre ex1-c court] ; un mot : [texte ex1-d moyen formule]\n\n| Mot | Classe |\n|---|---|\n| vite | [texte ex1-e] |\n\nCalcule $3 \\times 4$.\n\n[calcul ex1-f 2 lignes]\n',
        '',
      ).file,
      (name) => name,
      { print: true },
    );

    it('n’imprime ni marque, ni indice', () => {
      assert.doesNotMatch(printed, /ex1-|data-|Regarde|formule/);
    });

    it('imprime ○ de la largeur d’une case, l’exemple rempli, et chaque champ à sa taille', () => {
      assert.strictEqual(
        (printed.match(/<span class="rond"><span>○<\/span><\/span>/g) ?? []).length,
        2,
      );
      assert.match(printed, /<span class="trou exemple">E<\/span>/);
      assert.deepStrictEqual(
        [...printed.matchAll(/<span class="trou ([^"]+)"><\/span>/g)].map(([, c]) => c),
        ['liste long', 'nombre court', 'texte moyen', 'texte'],
      );
    });
  });

  it('l’IA lit l’énoncé sans marque, taille ni indice, et l’exemple rempli', () => {
    const statement = statementForAi(
      '## Exercice 1 : Essai\n\n*Exemple :* 1914 → [exemple=E]\n\n::: indice\nRegarde la date.\n:::\n\n1\\. Les deux : [liste ex1-a long formule]\n\n2\\. [choix ex1-b] ○ un pays ○ une capitale\n\n[calcul ex1-c 2 lignes formule]\n',
    );
    assert.strictEqual(
      statement,
      '## Exercice 1 : Essai\n\n*Exemple :* 1914 → E\n\n\n\n1\\. Les deux : [...]\n\n2\\. ○ un pays ○ une capitale\n\n[zone de calcul]\n',
    );
  });
});
