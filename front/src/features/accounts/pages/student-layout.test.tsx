import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { aStudent, aToday } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import { StudentLayout } from './student-layout';

describe('StudentLayout', () => {
  it('montre l’onglet « Aujourd’hui » et l’avatar de l’élève, qui mène aux réglages', async () => {
    server.use(
      http.get('/api/accounts/me', () =>
        HttpResponse.json(aStudent({ avatar: 'panda', onboarded: true })),
      ),
    );

    renderWithProviders(<StudentLayout />, { route: '/aujourdhui' });

    expect(await screen.findByRole('link', { name: 'Aujourd’hui' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    const settings = screen.getByRole('link', { name: 'Mes réglages' });
    expect(settings).toHaveAttribute('href', '/reglages');
    expect(settings).toHaveTextContent('🐼');
  });

  it('montre la série dans l’en-tête', async () => {
    const today = aToday();
    server.use(
      http.get('/api/accounts/me', () => HttpResponse.json(aStudent({ onboarded: true }))),
      http.get('/api/today', () =>
        HttpResponse.json(aToday({ streak: { ...today.streak, days: 3 } })),
      ),
    );

    renderWithProviders(<StudentLayout />, { route: '/aujourdhui' });

    expect(await screen.findByText('Ta série : 3 jours de révision d’affilée')).toBeInTheDocument();
  });

  it('garde l’onglet « Mes chapitres » actif sur la page d’un chapitre', async () => {
    server.use(
      http.get('/api/accounts/me', () => HttpResponse.json(aStudent({ onboarded: true }))),
    );

    renderWithProviders(<StudentLayout />, { route: '/chapitre/M01' });

    expect(await screen.findByRole('link', { name: 'Mes chapitres' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('ouvre « Ma team », actif aussi sur « Mes amis »', async () => {
    server.use(
      http.get('/api/accounts/me', () => HttpResponse.json(aStudent({ onboarded: true }))),
    );

    renderWithProviders(<StudentLayout />, { route: '/team/amis' });

    const tab = await screen.findByRole('link', { name: 'Ma team' });
    expect(tab).toHaveAttribute('href', '/team');
    expect(tab).toHaveAttribute('aria-current', 'page');
  });

  it('renvoie vers la bienvenue tant qu’elle n’est pas faite', async () => {
    renderWithProviders(<StudentLayout />, { route: '/aujourdhui' });

    await expect.poll(() => screen.getByTestId('location').textContent).toBe('/bienvenue');
  });
});
