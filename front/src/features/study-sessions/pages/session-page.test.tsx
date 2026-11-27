import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import type { StudySession } from '@/features/study-sessions/types';
import { problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import { SessionPage } from './session-page';

const aSession = (overrides: Partial<StudySession> = {}): StudySession => ({
  id: 7,
  kind: 'new',
  step: 'lesson',
  chapter: {
    code: 'M01',
    title: 'Calculs de base : priorités, relatifs, fractions',
    subject: 'maths',
    subjectName: 'Mathématiques',
  },
  stars: 0,
  lessonHtml:
    '<h2>1. Les priorités opératoires</h2><div class="box methode"><div class="box-title">Dans quel ordre calculer ?</div><p>Les parenthèses d’abord.</p></div>',
  reminderHtml: null,
  worksheet: null,
  result: null,
  summary: null,
  ...overrides,
});

const current = (session: StudySession) =>
  http.get('/api/study-sessions/current', () => HttpResponse.json(session));

describe('SessionPage', () => {
  it('montre la fiche de cours sur papier, à la première étape', async () => {
    server.use(current(aSession()));

    renderWithProviders(<SessionPage />, { route: '/seance' });

    expect(
      await screen.findByRole('heading', { name: '1. Les priorités opératoires' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Dans quel ordre calculer ?')).toBeInTheDocument();
    expect(screen.getByText('Fiche de cours', { selector: '.meta' })).toBeInTheDocument();
    expect(screen.getByRole('listitem', { current: 'step' })).toHaveTextContent('Fiche de cours');
    expect(screen.queryByText(/chrono/i)).not.toBeInTheDocument();
  });

  it('donne le plan de la fiche', async () => {
    server.use(current(aSession()));

    renderWithProviders(<SessionPage />, { route: '/seance' });

    const plan = await screen.findByRole('navigation', { name: 'Plan de la fiche' });
    expect(plan).toHaveTextContent('1. Les priorités opératoires');
  });

  it('passe à la feuille quand la fiche est lue', async () => {
    let read = false;
    server.use(
      current(aSession()),
      http.post('/api/study-sessions/7/lesson-read', () => {
        read = true;
        return HttpResponse.json(aSession({ step: 'worksheet', lessonHtml: null }));
      }),
    );
    renderWithProviders(<SessionPage />, { route: '/seance' });

    await userEvent.click(await screen.findByRole('button', { name: 'J’ai lu, à la feuille' }));

    expect(read).toBe(true);
    expect(await screen.findByRole('listitem', { current: 'step' })).toHaveTextContent('Feuille');
  });

  it('au rappel, montre les encadrés « À retenir » et la fiche entière à déplier', async () => {
    server.use(
      current(
        aSession({
          kind: 'retry',
          step: 'reminder',
          reminderHtml:
            '<div class="box retenir"><div class="box-title">À retenir</div><p>D’abord les parenthèses.</p></div>',
        }),
      ),
    );

    renderWithProviders(<SessionPage />, { route: '/seance' });

    expect(await screen.findByText('D’abord les parenthèses.')).toBeInTheDocument();
    expect(screen.getByText('Rappel : à retenir', { selector: '.meta' })).toBeInTheDocument();
    expect(screen.getByText('Revoir toute la fiche')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'C’est bon, à la feuille' })).toBeInTheDocument();
  });

  it('renvoie aux séances du jour quand aucune séance n’est en cours', async () => {
    server.use(
      http.get('/api/study-sessions/current', () => problem(404, '/problems/no-ongoing-session')),
    );

    renderWithProviders(<SessionPage />, { route: '/seance' });

    await expect.poll(() => screen.getByTestId('location').textContent).toBe('/aujourdhui');
  });

  it('signale une erreur serveur', async () => {
    server.use(http.get('/api/study-sessions/current', () => problem(500, 'about:blank')));

    renderWithProviders(<SessionPage />, { route: '/seance' });

    expect(await screen.findByRole('alert')).toHaveTextContent(/n’a pas pu être chargée/);
  });

  it('dit quand la lecture n’a pas pu être notée', async () => {
    server.use(
      current(aSession()),
      http.post('/api/study-sessions/7/lesson-read', () => problem(500, 'about:blank')),
    );
    renderWithProviders(<SessionPage />, { route: '/seance' });

    await userEvent.click(await screen.findByRole('button', { name: 'J’ai lu, à la feuille' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/n’a pas marché/);
  });
});
