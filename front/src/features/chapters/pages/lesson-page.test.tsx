import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import { LessonPage } from './lesson-page';

const chapter = {
  code: 'M01',
  title: 'Calculs de base',
  subject: 'maths',
  subjectName: 'Mathématiques',
  today: '2026-11-27',
  stars: 0,
  starsWon: [null, null, null],
  next: null,
  started: false,
  mastered: false,
  ongoing: false,
  history: [],
  pdfs: [{ label: 'Fiche de cours', url: '/api/tracks/x/chapters/M01/pdf/1-cours.pdf' }],
};

const renderLesson = () =>
  renderWithProviders(<LessonPage />, {
    path: '/chapitre/:code/cours',
    route: '/chapitre/M01/cours',
  });

describe('LessonPage', () => {
  it('montre la fiche, de quoi travailler le chapitre et le PDF', async () => {
    server.use(
      http.get('/api/chapters/M01', () => HttpResponse.json(chapter)),
      http.get('/api/chapters/M01/lesson', () =>
        HttpResponse.json({ html: '<h2>1. Les priorités opératoires</h2>' }),
      ),
    );

    renderLesson();

    expect(await screen.findByText('1. Les priorités opératoires')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Travailler ce chapitre' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Imprimer la fiche (PDF)' })).toHaveAttribute(
      'href',
      '/api/tracks/x/chapters/M01/pdf/1-cours.pdf',
    );
  });

  it('avant la date de l’étape, laisse la faire quand même, en second', async () => {
    server.use(
      http.get('/api/chapters/M01', () =>
        HttpResponse.json({
          ...chapter,
          started: true,
          stars: 1,
          next: { kind: 'review', dueOn: '2026-12-04' },
        }),
      ),
      http.get('/api/chapters/M01/lesson', () => HttpResponse.json({ html: '<h2>Cours</h2>' })),
    );

    renderLesson();

    expect(
      await screen.findByText(
        'Prochaine étape : révision, dans 7 jours. Elle marche mieux en attendant.',
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Faire la révision maintenant' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Travailler ce chapitre' }),
    ).not.toBeInTheDocument();
  });

  it('signale une erreur serveur', async () => {
    server.use(
      http.get('/api/chapters/M01', () => HttpResponse.json(chapter)),
      http.get('/api/chapters/M01/lesson', () => problem(500, 'about:blank')),
    );

    renderLesson();

    expect(await screen.findByRole('alert')).toHaveTextContent(/n’a pas pu être chargée/);
  });
});
