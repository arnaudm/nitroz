import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { aStudySession, problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import { CurrentSessionRedirect, SummaryRedirect } from './legacy-redirects';

const location = () => screen.getByTestId('location').textContent;

describe('anciennes adresses de séance', () => {
  it('/seance mène à l’étape en cours', async () => {
    server.use(
      http.get('/api/study-sessions/current', () =>
        HttpResponse.json(aStudySession({ step: 'answer_key' })),
      ),
    );

    renderWithProviders(<CurrentSessionRedirect />, { path: '/seance', route: '/seance' });

    await expect.poll(location).toBe('/chapitre/M01/seance/corrige-1');
  });

  it('/seance sans séance en cours mène aux séances du jour', async () => {
    server.use(
      http.get('/api/study-sessions/current', () => problem(404, '/problems/no-ongoing-session')),
    );

    renderWithProviders(<CurrentSessionRedirect />, { path: '/seance', route: '/seance' });

    await expect.poll(location).toBe('/aujourdhui');
  });

  it('/seance/bilan/:id mène au bilan sous son chapitre', async () => {
    server.use(
      http.get('/api/study-sessions/7', () =>
        HttpResponse.json(aStudySession({ step: 'summary' })),
      ),
    );

    renderWithProviders(<SummaryRedirect />, {
      path: '/seance/bilan/:id',
      route: '/seance/bilan/7',
    });

    await expect.poll(location).toBe('/chapitre/M01/seance/bilan');
  });
});
