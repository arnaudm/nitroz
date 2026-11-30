import assert from 'assert';

import { fieldWidth, toForm } from '../../../app/features/tracks/worksheet';
import type { Question } from '../../../app/features/tracks/worksheet';

const HTML = `
<p>Pas de calculatrice.</p>
<h2>Exercice 1 : Calculer</h2>
<ol><li>a) 5 + 3 = <span class="trou"></span></li><li>b) 2 × 4 = <span class="trou"></span></li></ol>
<div class="cadre" style="--n:4"></div>
<h2>Exercice 2 : Choisir</h2>
<p>1. Le Président est élu pour : ☐ 4 ans ☐ 5 ans ☐ 7 ans</p>
<table><thead><tr><th>Mot</th><th>Classe</th></tr></thead>
<tbody><tr><td>maison</td><td></td></tr><tr><td>vite</td><td>adverbe</td></tr></tbody></table>
<p>Explique ta réponse.</p>
<div class="lignes"><div></div><div></div><div></div></div>
`;

describe('tracks/worksheet', function () {
  const form = toForm(HTML, 'M01', 1);

  it('fait une question de chaque champ, repérée par exercice et par rang', () => {
    assert.deepStrictEqual(
      form.questions.map((q) => [q.ref, q.kind, q.required]),
      [
        ['M01-f1-ex1-a', 'text', true],
        ['M01-f1-ex1-b', 'text', true],
        ['M01-f1-ex1-c', 'calc', true],
        ['M01-f1-ex2-a', 'check', true],
        ['M01-f1-ex2-b', 'cell', false],
        ['M01-f1-ex2-c', 'writing', true],
      ],
    );
  });

  it('nomme chaque question par ce qui l’entoure', () => {
    assert.strictEqual(form.questions[0].label, 'a) 5 + 3 =');
    assert.strictEqual(form.questions[3].label, '1. Le Président est élu pour : 4 ans 5 ans 7 ans');
    assert.strictEqual(form.questions[4].label, 'maison · Classe');
    assert.strictEqual(form.questions[5].label, 'Explique ta réponse.');
  });

  it('compte les cases et les lignes', () => {
    assert.strictEqual(form.questions[3].options, 3);
    assert.strictEqual(form.questions[2].lines, 4);
    assert.strictEqual(form.questions[5].lines, 3);
  });

  it('laisse un emplacement par champ dans le HTML, et plus aucune marque', () => {
    assert.strictEqual((form.html.match(/data-q="M01-f1-ex2-a"/g) ?? []).length, 3);
    assert.match(form.html, /data-option="2"/);
    assert.doesNotMatch(form.html, /class="(trou|cadre|lignes)"|☐/);
  });
});

describe('tracks/worksheet, les expressions', function () {
  const form = toForm(
    `<h2>Exercice 1 : Développer</h2>
<p>a) (x+3)(x+4) = <span class="trou" data-expected="$x^2+7x+12$"></span></p>
<p>b) Le programme donne <span class="trou" data-expected="$x^2+6x+9$" data-match="value"></span></p>
<p>c) 3 + 4 = <span class="trou" data-expected="7"></span></p>`,
    'M05',
    1,
  );

  it('fait un champ mathématique d’une réponse attendue en $…$, avec sa règle', () => {
    assert.deepStrictEqual(
      form.questions.map((q) => [q.ref, q.math ?? false, q.match ?? null]),
      [
        ['M05-f1-ex1-a', true, 'form'],
        ['M05-f1-ex1-b', true, 'value'],
        ['M05-f1-ex1-c', false, null],
      ],
    );
    assert.doesNotMatch(form.html, /x\^2|data-match/);
  });
});

describe('tracks/worksheet, un champ dans une cellule', function () {
  const form = toForm(
    `<h2>Exercice 1 : Classer</h2>
<table><thead><tr><th>Mot</th><th>Classe</th></tr></thead>
<tbody><tr><td>maison</td><td><span class="trou" data-expected="nom"></span></td></tr></tbody></table>`,
    'F01',
    1,
  );

  it('se nomme par sa ligne et sa colonne, comme une cellule vide', () => {
    assert.strictEqual(form.questions[0].label, 'maison · Classe');
  });
});

const q = (expected?: string[], kind: Question['kind'] = 'text'): Question => ({
  ref: 'M01-f1-ex1-a',
  kind,
  required: true,
  label: '',
  ...(expected ? { expected } : {}),
});

describe('tracks/worksheet, la largeur d’un champ', function () {
  it('se règle sur la plus longue réponse attendue, par paliers', () => {
    assert.strictEqual(fieldWidth(q(['-4'])), 6);
    assert.strictEqual(fieldWidth(q(['-10', '−10'])), 6);
    assert.strictEqual(fieldWidth(q(['3,75', '15/4'])), 10);
    assert.strictEqual(fieldWidth(q(['complément du nom'])), 20);
  });

  it('mesure une expression à ce qui s’affiche', () => {
    assert.strictEqual(fieldWidth(q(['$\\frac{3}{4}$'])), 6);
    assert.strictEqual(fieldWidth(q(['$3x^{2} + 6x$'])), 10);
  });

  it('laisse la largeur par défaut sans réponse attendue, et aux autres champs', () => {
    assert.strictEqual(fieldWidth(q()), undefined);
    assert.strictEqual(fieldWidth(q(['4'], 'cell')), undefined);
  });

  it('lit le mot écrit juste après un champ : une unité, ou rien qui en soit une', () => {
    const form = toForm(
      `<h2>Exercice 1 : Mesurer</h2>
       <p>a) <span class="trou" data-expected="92"></span> % des élèves.</p>
       <p>b) <span class="trou" data-expected="250"></span>&nbsp;cm³, puis <span class="trou" data-expected="12"></span> et <span class="trou" data-expected="5"></span>.</p>
       <p>c) <span class="trou" data-expected="3"></span> <span class="katex"><span class="katex-mathml">Ω</span><span class="katex-html">Ω</span></span></p>
       <p>d) <span class="trou" data-expected="7"></span> b) la suite</p>`,
      'P01',
      1,
    );

    assert.deepStrictEqual(
      form.questions.map((question) => question.after),
      ['%', 'cm³', 'et', undefined, 'Ω', undefined],
    );
  });
});
