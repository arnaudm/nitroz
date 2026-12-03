import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import type { StudySession } from '../types';
import { AnswerKeySection } from './answer-key-section';

const session: StudySession = {
  id: 7,
  kind: 'new',
  step: 'answer_key',
  chapter: {
    code: 'M01',
    title: 'Calculs de base',
    subject: 'maths',
    subjectName: 'Mathématiques',
  },
  stars: 0,
  lessonHtml: null,
  reminderHtml: null,
  worksheet: {
    number: 1,
    attempt: 1,
    html: '<p>a) 5 + 3 × 4 = <span data-q="M01-f1-ex1-a"></span></p>',
    questions: [
      { ref: 'M01-f1-ex1-a', kind: 'text', required: true, math: false, label: 'a) 5 + 3 × 4 =' },
      { ref: 'M01-f1-ex1-b', kind: 'text', required: true, math: false, label: 'b) 2 + 2 =' },
      {
        ref: 'M01-f1-ex1-c',
        kind: 'check',
        required: true,
        math: false,
        options: 2,
        single: true,
        label: 'c) 17 est-il pair ?',
      },
      {
        ref: 'M01-f1-ex1-d',
        kind: 'writing',
        required: true,
        math: false,
        lines: 2,
        label: 'd) Explique.',
      },
    ],
    answers: {
      'M01-f1-ex1-a': '32',
      'M01-f1-ex1-b': '4',
      'M01-f1-ex1-c': [0],
      'M01-f1-ex1-d': 'On calcule de gauche à droite.',
    },
    locked: [],
    calculator: null,
  },
  result: {
    score: 0,
    passed: false,
    attempt: 3,
    marks: {
      'M01-f1-ex1-a': false,
      'M01-f1-ex1-b': true,
      'M01-f1-ex1-c': false,
      'M01-f1-ex1-d': null,
    },
    hints: { 'M01-f1-ex1-a': 'Commence par les ×.' },
    exerciseHints: { 1: 'Relis la consigne.' },
    feedback: { 'M01-f1-ex1-c': 'Un nombre pair se termine par 0, 2, 4, 6 ou 8.' },
    redoCount: 2,
    improved: null,
    editable: [],
    pending: false,
    canRetry: false,
    aiUngraded: 0,
  },
  summary: null,
};

const answerKey = (toReview = [{ ref: 'M01-f1-ex1-a', label: 'a) 5 + 3 × 4 =' }]) =>
  http.get('/api/study-sessions/7/answer-key', () =>
    HttpResponse.json({
      html: [
        '<h2>Exercice 1 : Échauffement</h2>',
        '<p>a) 5 + 3 × 4 = <span data-q="M01-f1-ex1-a"></span></p>',
        '<p>b) 2 + 2 = <span data-q="M01-f1-ex1-b"></span></p>',
        '<p>c) 17 est-il pair ? <span data-q="M01-f1-ex1-c" data-option="0"></span> oui <span data-q="M01-f1-ex1-c" data-option="1"></span> non</p>',
        '<p>d) Explique.</p><div data-q="M01-f1-ex1-d"></div>',
        '<div class="box methode corrige-exercice"><h3 class="box-title">Corrigé de l’exercice 1</h3><p>a) 5 + 12 = 17</p></div>',
        '<div class="box piege erreurs-frequentes"><div class="box-title">Erreurs fréquentes à surveiller</div><p>Calculer de gauche à droite.</p></div>',
      ].join(''),
      expected: {
        'M01-f1-ex1-a': { html: '17' },
        'M01-f1-ex1-b': { html: '4' },
        'M01-f1-ex1-c': { options: [1] },
      },
      toReview,
    }),
  );

describe('AnswerKeySection', () => {
  it('montre la feuille corrigée : la réponse attendue sous ce qui n’est pas juste', async () => {
    server.use(answerKey());

    renderWithProviders(<AnswerKeySection session={session} />);

    expect(await screen.findByText('Feuille d’exercices 1, corrigée')).toBeInTheDocument();
    // à revoir : sa réponse, puis la réponse attendue
    expect(screen.getByRole('textbox', { name: 'a) 5 + 3 × 4 =' })).toHaveValue('32');
    expect(screen.getByText('Réponse :', { exact: false, selector: '.attendu' })).toHaveTextContent(
      'Réponse : 17',
    );
    // juste : pas de « Réponse : »
    expect(screen.getByRole('textbox', { name: 'b) 2 + 2 =' })).toHaveValue('4');
    expect(screen.getAllByText(/^Réponse :/)).toHaveLength(1);
    // un choix à revoir : la bonne option marquée, le retour de la correction, sans indice
    expect(screen.getByText('bonne réponse')).toBeInTheDocument();
    expect(screen.getByText('Un nombre pair se termine par 0, 2, 4, 6 ou 8.')).toBeInTheDocument();
    expect(screen.queryByText('Commence par les ×.')).not.toBeInTheDocument();
    expect(screen.queryByText('Relis la consigne.')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Revoir le cours' })).not.toBeInTheDocument();
    // hors note : la réponse, sans état
    expect(screen.getByRole('textbox', { name: 'd) Explique.' })).toHaveValue(
      'On calcule de gauche à droite.',
    );
    // l'explication sous l'exercice, les erreurs fréquentes en fin de feuille
    expect(screen.getByText('Corrigé de l’exercice 1')).toBeInTheDocument();
    expect(screen.getByText('Erreurs fréquentes à surveiller')).toBeInTheDocument();
    expect(screen.queryByText('Revoir ma feuille corrigée')).not.toBeInTheDocument();
    // sous chaque question à revoir : « Je pense que ma réponse est juste »
    expect(
      screen.getAllByRole('button', { name: /Je pense que ma réponse est juste/ }),
    ).toHaveLength(2);
    expect(screen.getByText('Regarde surtout la question à revoir :')).toBeInTheDocument();
  });

  it('rappelle la note obtenue', async () => {
    server.use(answerKey());

    renderWithProviders(
      <AnswerKeySection session={{ ...session, result: { ...session.result!, score: 75 } }} />,
    );

    expect(await screen.findByRole('heading', { name: 'Ta note, essai 3' })).toBeInTheDocument();
    expect(screen.getByText('75 %')).toBeInTheDocument();
  });

  it('colore l’option cochée selon qu’elle est juste, la bonne option non cochée à côté', async () => {
    server.use(answerKey());

    renderWithProviders(<AnswerKeySection session={session} />);

    await screen.findByText('Feuille d’exercices 1, corrigée');
    const [chosen, right] = screen.getAllByRole('radio', { name: /17 est-il pair/ });
    expect(chosen).toBeChecked();
    expect(chosen).toHaveAttribute('data-etat', 'redo');
    expect(right).not.toBeChecked();
    expect(right.nextElementSibling).toHaveTextContent('bonne réponse');
  });

  it('amène à la question à revoir depuis la carte, focus compris', async () => {
    server.use(answerKey());

    renderWithProviders(<AnswerKeySection session={session} />);

    await userEvent.click(await screen.findByRole('link', { name: '« a) 5 + 3 × 4 = »' }));

    expect(screen.getByRole('textbox', { name: 'a) 5 + 3 × 4 =' })).toHaveFocus();
  });

  it('dit quand tout est juste', async () => {
    server.use(answerKey([]));

    renderWithProviders(<AnswerKeySection session={session} />);

    expect(
      await screen.findByText('Tout est juste : jette un œil pour vérifier ta méthode.'),
    ).toBeInTheDocument();
  });

  it('termine la séance et ouvre le bilan', async () => {
    server.use(
      answerKey(),
      http.post('/api/study-sessions/7/finish', () =>
        HttpResponse.json({ ...session, step: 'summary' }),
      ),
    );
    renderWithProviders(<AnswerKeySection session={session} />);

    await userEvent.click(await screen.findByRole('button', { name: 'Terminer la séance' }));

    await expect
      .poll(() => screen.getByTestId('location').textContent)
      .toBe('/chapitre/M01/seance/bilan');
  });

  it('signale un corrigé qui ne se charge pas', async () => {
    server.use(http.get('/api/study-sessions/7/answer-key', () => problem(500, 'about:blank')));

    renderWithProviders(<AnswerKeySection session={session} />);

    expect(await screen.findByRole('alert')).toHaveTextContent(/n’a pas pu être chargé/);
  });

  it('signale une séance qui n’a pas pu être terminée', async () => {
    server.use(
      answerKey(),
      http.post('/api/study-sessions/7/finish', () => problem(500, 'about:blank')),
    );
    renderWithProviders(<AnswerKeySection session={session} />);

    await userEvent.click(await screen.findByRole('button', { name: 'Terminer la séance' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/n’a pas pu être terminée/);
  });
});
