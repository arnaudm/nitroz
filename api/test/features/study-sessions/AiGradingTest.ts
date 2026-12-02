import assert from 'assert';

import { gradingMessages } from '../../../app/features/study-sessions/ai-grading';
import type { Question } from '../../../app/features/tracks/worksheet';

describe('la consigne de correction par l’IA', function () {
  const zone: Question = {
    ref: 'H01-f1-ex3-f',
    kind: 'writing',
    required: true,
    label: 'Corrige ici les phrases fausses :',
  };
  const exercise = {
    statement: '## Exercice 3 : Vrai ou faux ?',
    answerKey: 'Attendu : **1914**.',
  };
  const [system, user] = gradingMessages('3ème', exercise, zone, 'la guerre a commencé en 1914');

  it('envoie l’exercice, la question et la réponse, rien d’autre de l’élève', () => {
    assert.strictEqual(system.role, 'system');
    assert.match(system.content, /élève de 3ème/);
    assert.strictEqual(user.role, 'user');
    assert.match(user.content, /Énoncé :\n## Exercice 3/);
    assert.match(user.content, /Corrigé de cette question :\nAttendu : \*\*1914\*\*/);
    assert.match(user.content, /Question \(rédaction\) : Corrige ici les phrases fausses/);
    assert.match(user.content, /Réponse de l'élève :\nla guerre a commencé en 1914$/);
  });

  it('juge une rédaction sur le fond de l’« Attendu », sans exiger plus', () => {
    assert.match(system.content, /Juge sur le fond ce que la ligne « Attendu » exige/);
    assert.match(
      system.content,
      /n'exige ni un élément qu'elle ne cite pas, ni une phrase recopiée/,
    );
    assert.match(system.content, /une autre date, un autre pays\) reste faux/);
  });

  it('demande une piste qui ne donne ni la réponse, ni la phrase ou la case à changer', () => {
    assert.match(system.content, /ne cite aucun élément attendu que l'élève n'a pas écrit/);
    assert.match(system.content, /même s'il apparaît ailleurs dans l'énoncé/);
    assert.match(
      system.content,
      /ne dit jamais quelle affirmation de l'énoncé est vraie ou fausse/,
    );
    assert.match(system.content, /ni quelle case cocher ou changer/);
    assert.match(system.content, /par sa lettre ou son numéro/);
    assert.match(system.content, /Relis la partie du cours sur/);
    assert.match(system.content, /tutoie l'élève et reste bienveillante/);
    assert.match(system.content, /"manque": "la piste ; vide si c'est juste"/);
  });
});
