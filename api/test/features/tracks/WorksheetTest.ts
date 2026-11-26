import assert from 'assert';

import { toForm } from '../../../app/features/tracks/worksheet';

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
