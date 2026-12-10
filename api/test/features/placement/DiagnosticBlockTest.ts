import assert from 'assert';

import { parseAnswerKey } from '../../../app/features/tracks/answer-key';

// Le bloc « ::: diagnostic » d'un corrigé de bilan (US-59) : ce que l'exercice teste, le
// chapitre vers lequel il renvoie, et le budget de temps par question.

const key = (block: string) =>
  parseAnswerKey(
    `# Feuille 1\n\n## Exercice 1\n\n::: correction\nex1-a = 7\n:::\n\n${block}\n\nDu texte après.\n`,
  );

const exerciseOf = (block: string) => key(block).sheets[0]!.exercises[0]!;

const problemsOf = (block: string) => key(block).problems;

describe('bloc ::: diagnostic', function () {
  it('lit le chapitre, ce qui est testé et le budget', function () {
    const exercise = exerciseOf(
      '::: diagnostic\nchapitre: M0a\nteste: les compléments à 10\nbudget: 5 s par question\n:::',
    );
    assert.strictEqual(exercise.diagnostic?.chapter, 'M0a');
    assert.strictEqual(exercise.diagnostic?.tests, 'les compléments à 10');
    assert.strictEqual(exercise.diagnostic?.budgetMs, 5000);
  });

  it('accepte un exercice sans budget : rien n’y est jugé sur la vitesse', function () {
    const exercise = exerciseOf('::: diagnostic\nchapitre: M01\nteste: le rang des chiffres\n:::');
    assert.strictEqual(exercise.diagnostic?.budgetMs, null);
  });

  it('ne laisse pas le bloc dans ce qui s’affiche', function () {
    const exercise = exerciseOf(
      '::: diagnostic\nchapitre: M0a\nteste: les doubles\nbudget: 5 s par question\n:::',
    );
    assert.ok(!exercise.explanation.includes('diagnostic'));
    assert.ok(!exercise.explanation.includes('M0a'));
    assert.ok(exercise.explanation.includes('Du texte après.'));
  });

  it('laisse l’exercice sans diagnostic quand le bloc est absent', function () {
    const doc = parseAnswerKey('# Feuille 1\n\n## Exercice 1\n\n::: correction\nex1-a = 7\n:::\n');
    assert.strictEqual(doc.sheets[0]!.exercises[0]!.diagnostic, undefined);
    assert.deepStrictEqual(doc.problems, []);
  });

  describe('ce qui est signalé', function () {
    it('un code de chapitre qui n’en est pas un', function () {
      const problems = problemsOf('::: diagnostic\nchapitre: bilan\nteste: les doubles\n:::');
      assert.strictEqual(problems.length, 1);
      assert.strictEqual(problems[0]!.check, 12);
      assert.ok(problems[0]!.detail.includes('bilan'));
    });

    it('un « teste » manquant', function () {
      const problems = problemsOf('::: diagnostic\nchapitre: M0a\n:::');
      assert.strictEqual(problems.length, 1);
      assert.ok(problems[0]!.detail.includes('teste'));
    });

    it('un budget mal écrit', function () {
      const problems = problemsOf(
        '::: diagnostic\nchapitre: M0a\nteste: les doubles\nbudget: vite\n:::',
      );
      assert.strictEqual(problems.length, 1);
      assert.ok(problems[0]!.detail.includes('budget'));
    });

    it('une clé inconnue', function () {
      const problems = problemsOf(
        '::: diagnostic\nchapitre: M0a\nteste: les doubles\nniveau: CE2\n:::',
      );
      assert.strictEqual(problems.length, 1);
      assert.ok(problems[0]!.detail.includes('niveau'));
    });
  });
});
