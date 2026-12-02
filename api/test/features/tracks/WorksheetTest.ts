import assert from 'assert';

import katex from 'katex';

import { toDeclaredForm } from '../../../app/features/tracks/declared-form';
import { latexToText } from '../../../app/features/tracks/worksheet';

// Le formulaire d'une feuille, lu dans le HTML que donne le rendu des marques
// (render.ts) : une question par marque, nommée par ce qui l'entoure

const field = (format: string, id: string, size = '') =>
  `<span class="trou" data-mark="${format}" data-id="${id}"${size ? ` data-size="${size}"` : ''}></span>`;

const HTML = `
<h2>Exercice 1 : Calculer</h2>
<ol><li>a) 5 + 3 = ${field('nombre', 'ex1-a', 'court')}</li><li>b) 2 × 4 = ${field('nombre', 'ex1-b', 'court')}</li></ol>
<p>Tes étapes :</p>
<div class="cadre" style="--n:4" data-mark="calcul" data-id="ex1-c"></div>
<h2>Exercice 2 : Choisir</h2>
<p>1. Le Président est élu pour : <span class="choix" data-mark="choix" data-id="ex2-a"></span> ○ 4 ans ○ 5 ans ○ 7 ans</p>
<table><thead><tr><th>Mot</th><th>Classe</th></tr></thead>
<tbody><tr><td>maison</td><td>${field('texte', 'ex2-b')}</td></tr></tbody></table>
<p>Explique ta réponse.</p>
<div class="lignes" data-mark="rédaction" data-id="ex2-c"><div></div><div></div><div></div></div>
`;

describe('tracks/worksheet', function () {
  const { form } = toDeclaredForm(HTML, 'M01', 1, null);

  it('fait une question de chaque marque, à l’identifiant qu’elle déclare', () => {
    assert.deepStrictEqual(
      form.questions.map((q) => [q.ref, q.kind, q.required, q.exercise, q.size]),
      [
        ['M01-f1-ex1-a', 'text', true, 1, 'court'],
        ['M01-f1-ex1-b', 'text', true, 1, 'court'],
        ['M01-f1-ex1-c', 'calc', true, 1, undefined],
        ['M01-f1-ex2-a', 'check', true, 2, undefined],
        ['M01-f1-ex2-b', 'text', true, 2, undefined],
        ['M01-f1-ex2-c', 'writing', true, 2, undefined],
      ],
    );
  });

  it('nomme chaque question par ce qui l’entoure', () => {
    assert.strictEqual(form.questions[0].label, 'a) 5 + 3 =');
    assert.strictEqual(form.questions[2].label, 'Tes étapes :');
    assert.strictEqual(form.questions[3].label, '1. Le Président est élu pour : 4 ans 5 ans 7 ans');
    assert.strictEqual(form.questions[4].label, 'maison · Classe');
    assert.strictEqual(form.questions[5].label, 'Explique ta réponse.');
  });

  it('compte les options et les lignes', () => {
    assert.strictEqual(form.questions[3].options, 3);
    assert.strictEqual(form.questions[2].lines, 4);
    assert.strictEqual(form.questions[5].lines, 3);
  });

  it('laisse un emplacement par champ dans le HTML, et plus aucune marque', () => {
    assert.strictEqual((form.html.match(/data-q="M01-f1-ex2-a"/g) ?? []).length, 3);
    assert.match(form.html, /data-option="2"/);
    assert.doesNotMatch(form.html, /class="(trou|cadre|lignes|choix)"|data-mark|○/);
  });
});

describe('tracks/worksheet, les libellés précis', function () {
  const { form } = toDeclaredForm(
    `<h2>Exercice 1 : Repérer</h2>
<p>1. Métropole 1 : ${field('texte', 'ex1-a', 'moyen')} 2 : ${field('texte', 'ex1-b', 'moyen')} 3 : ${field('texte', 'ex1-c', 'moyen')}</p>
<p>${field('texte', 'ex1-d', 'moyen')} ${field('texte', 'ex1-e', 'moyen')}</p>`,
    'G09',
    1,
    null,
  );

  it('nomme un champ par le début de son paragraphe, puis par ce qui le sépare du précédent', () => {
    assert.deepStrictEqual(
      form.questions.map((q) => q.label),
      [
        '1. Métropole 1 :',
        '1. Métropole 1 : … · 2 :',
        '1. Métropole 1 : … · 3 :',
        'Question 4',
        'Question 5',
      ],
    );
  });

  it('garde le libellé d’avant, le paragraphe entier, pour les réponses déjà enregistrées', () => {
    assert.strictEqual(form.questions[0].previousLabel, '1. Métropole 1 : 2 : 3 :');
    assert.strictEqual(form.questions[3].previousLabel, undefined);
  });
});

describe('tracks/worksheet, les formules dans un libellé', function () {
  it('lit une formule dans sa source LaTeX', () => {
    assert.strictEqual(latexToText('\\dfrac{2}{3} + \\dfrac{1}{6} ='), '2/3+1/6=');
    assert.strictEqual(latexToText('\\dfrac{10^8}{10^{-5}}'), '10⁸/10⁻⁵');
    assert.strictEqual(latexToText('\\sqrt{36 + 64}'), '√(36+64)');
    assert.strictEqual(latexToText('3{,}5 \\times 10^3 ='), '3,5×10³=');
    assert.strictEqual(latexToText('U = U_1 + U_2'), 'U=U₁+U₂');
    assert.strictEqual(latexToText('\\widehat{ABC} = 40^\\circ'), '∠ABC=40°');
    assert.strictEqual(latexToText('\\cos x \\approx 0{,}5'), 'cos x≈0,5');
    assert.strictEqual(latexToText('12 \\text{ cm}'), '12 cm');
  });

  it('nomme une fraction lisiblement, sans les caractères de mise en page de KaTeX', () => {
    const formula = katex.renderToString('\\dfrac{2}{3} + \\dfrac{1}{6} =');
    const { form } = toDeclaredForm(
      `<h2>Exercice 4 : Comme au brevet</h2><p>2. ${formula} ${field('fraction', 'ex4-b', 'court')} <em>(fraction irréductible)</em></p>`,
      'M21',
      1,
      null,
    );

    assert.strictEqual(form.questions[0].label, '2. 2/3+1/6=');
  });
});

describe('tracks/worksheet, les expressions', function () {
  it('fait un champ mathématique d’un [expression], et de lui seul', () => {
    const { form } = toDeclaredForm(
      `<h2>Exercice 1 : Développer</h2>
<p>a) (x+3)(x+4) = ${field('expression', 'ex1-a', 'moyen')}</p>
<p>c) 3 + 4 = ${field('nombre', 'ex1-b', 'court')}</p>`,
      'M05',
      1,
      null,
    );
    assert.deepStrictEqual(
      form.questions.map((q) => [q.ref, q.math]),
      [
        ['M05-f1-ex1-a', true],
        ['M05-f1-ex1-b', false],
      ],
    );
  });
});
