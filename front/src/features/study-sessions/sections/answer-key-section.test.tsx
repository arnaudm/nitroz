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
    ],
    answers: { 'M01-f1-ex1-a': '32' },
    locked: [],
    calculator: null,
  },
  result: {
    score: 0,
    passed: false,
    attempt: 3,
    marks: { 'M01-f1-ex1-a': false },
    hints: {},
    feedback: {},
    redoCount: 1,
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
      html: '<h2>Exercice 1 : Échauffement</h2><p>a) 5 + 12 = 17</p>',
      toReview,
    }),
  );

describe('AnswerKeySection', () => {
  it('montre le corrigé et les questions à regarder d’abord', async () => {
    server.use(answerKey());

    renderWithProviders(<AnswerKeySection session={session} />);

    expect(await screen.findByText('a) 5 + 12 = 17')).toBeInTheDocument();
    expect(screen.getByText('Corrigé de la feuille 1')).toBeInTheDocument();
    expect(screen.getByText('Regarde surtout la question à revoir :')).toBeInTheDocument();
    expect(screen.getByText('« a) 5 + 3 × 4 = »')).toBeInTheDocument();
    expect(screen.getByText('Revoir ma feuille corrigée')).toBeInTheDocument();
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
