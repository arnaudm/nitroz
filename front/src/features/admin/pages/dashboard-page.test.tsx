import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import type { Dashboard } from '../types';
import { DashboardPage } from './dashboard-page';

const DASHBOARD: Dashboard = {
  signups: {
    total: 42,
    classes: [
      { label: '4ème', count: 0 },
      { label: '3ème', count: 42 },
    ],
    thisWeek: 12,
    weeks: [
      { week: '2026-11-16', count: 7 },
      { week: '2026-11-23', count: 12 },
    ],
    consent: 31,
    adults: 40,
    invitedAdults: 6,
  },
  activity: {
    active7: 28,
    days: [
      { day: '2026-11-29', count: 30 },
      { day: '2026-11-30', count: 21 },
    ],
    neverStarted: 5,
    deletionWarned: 1,
  },
  success: {
    firstTryRate: 64,
    firstTries: 120,
    blocked: [{ chapter: 'M05 · Calcul littéral', students: 3 }],
  },
  content: {
    questions: [
      { place: 'M05 · feuille 1 · ex. 2 b', label: 'b) Développe', answers: 23, rate: 78 },
    ],
    confusions: [{ chapter: 'M05 · Calcul littéral', label: 'La double distributivité', count: 4 }],
    aiUngraded: 2,
    openReports: 4,
  },
};

describe('DashboardPage', () => {
  it('donne les inscriptions, l’activité, la réussite et le contenu à vérifier', async () => {
    server.use(http.get('/api/admin/dashboard', () => HttpResponse.json(DASHBOARD)));

    renderWithProviders(<DashboardPage />);

    expect(await screen.findByRole('heading', { name: 'Administration' })).toBeInTheDocument();
    expect(document.title).toBe('Administration · Nitroz');
    expect(screen.getByRole('link', { name: 'Signalements à traiter : 4' })).toHaveAttribute(
      'href',
      '/admin/signalements',
    );
    expect(screen.getByText('4ème : 0 · 3ème : 42')).toBeInTheDocument();
    expect(screen.getByText('74 %')).toBeInTheDocument();
    expect(screen.getByText('31 sur 42')).toBeInTheDocument();
    // chaque graphique a son résumé en texte
    expect(
      screen.getByText(
        'Inscriptions par semaine. 12 inscriptions cette semaine, 7 inscriptions la semaine précédente.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByText(/51 en tout, 21 séances aujourd’hui/)).toBeInTheDocument();
    expect(screen.getByText('64 %')).toBeInTheDocument();
    expect(screen.getByText('M05 · Calcul littéral')).toBeInTheDocument();
    expect(
      screen.getByText(/M05 · feuille 1 · ex. 2 b · 78 % à revoir sur 23 réponses/),
    ).toBeInTheDocument();
    expect(screen.getByText(/« La double distributivité » : 4/)).toBeInTheDocument();
  });

  it('répond « Page introuvable » à qui n’administre pas le site', async () => {
    server.use(http.get('/api/admin/dashboard', () => problem(404, '/problems/not-found')));

    renderWithProviders(<DashboardPage />);

    expect(
      await screen.findByRole('heading', { name: 'Cette page n’existe pas' }),
    ).toBeInTheDocument();
  });

  it('signale une erreur serveur', async () => {
    server.use(http.get('/api/admin/dashboard', () => problem(500, 'about:blank')));

    renderWithProviders(<DashboardPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent(/n’a pas pu être chargé/);
  });
});
