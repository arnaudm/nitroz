import { screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import type { Team } from '../types';
import { TeamPage } from './team-page';

const NONE = [false, false, false, false, false, false, false];

// Mercredi : Léo a fait une séance aujourd'hui, Zoé trois lundi
const aTeam = (overrides: Partial<Team> = {}): Team => ({
  today: '2026-12-02',
  cards: [
    {
      id: null,
      firstName: 'Léo',
      avatar: 'fox',
      sessions: 1,
      days: [false, false, true, false, false, false, false],
      streak: null,
    },
    {
      id: 4,
      firstName: 'Marie-Charlotte',
      avatar: 'cat',
      sessions: 6,
      days: [true, true, false, false, false, false, false],
      streak: 12,
    },
    { id: 9, firstName: 'Zoé', avatar: 'owl', sessions: 0, days: NONE, streak: null },
  ],
  ...overrides,
});

const renderTeam = (team: Team = aTeam()) => {
  server.use(http.get('/api/team', () => HttpResponse.json(team)));
  return renderWithProviders(<TeamPage />);
};

describe('TeamPage', () => {
  it('montre ma carte puis celles de mes amis, avec ce que chacun a fait', async () => {
    renderTeam();

    const cards = await screen.findAllByRole('heading', { level: 3 });
    expect(cards.map((h) => h.textContent)).toEqual(['Léo', 'Marie-Charlotte', 'Zoé']);
    expect(screen.getByText('Toi')).toBeInTheDocument();
    expect(screen.getByText('1 séance cette semaine')).toBeInTheDocument();
    expect(screen.getByText('6 séances cette semaine')).toBeInTheDocument();
    expect(screen.getByText('Série : 12 jours')).toBeInTheDocument();
    expect(screen.getByText('Pas encore de séance cette semaine')).toBeInTheDocument();
    expect(screen.getAllByText(/Série/)).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'Inviter un ami' })).toHaveAttribute(
      'href',
      '/team/amis',
    );
    expect(document.title).toBe('Ma team · Nitroz');
  });

  it('dit chaque jour aux lecteurs d’écran, sans parler de jour manqué', async () => {
    renderTeam();

    const [, marie, zoe] = await screen.findAllByRole('list');
    expect(within(marie).getByText('Lundi : au moins une séance')).toBeInTheDocument();
    expect(
      within(marie).getByText('Mercredi, aujourd’hui : pas encore de séance'),
    ).toBeInTheDocument();
    expect(within(marie).getByText('Jeudi : à venir')).toBeInTheDocument();
    expect(within(zoe).getByText('Mardi : pas de séance')).toBeInTheDocument();
    expect(screen.queryByText(/manqu/)).not.toBeInTheDocument();
  });

  it('invite à inviter un ami quand la team est vide', async () => {
    renderTeam(aTeam({ cards: aTeam().cards.slice(0, 1) }));

    expect(
      await screen.findByText(
        'Ta team est vide pour l’instant. Invite un ami : vous verrez la semaine l’un de l’autre.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Inviter un ami' })).toHaveAttribute(
      'href',
      '/team/amis',
    );
  });

  it('signale une erreur serveur', async () => {
    server.use(http.get('/api/team', () => problem(500, '/problems/internal')));
    renderWithProviders(<TeamPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Ta team n’a pas pu être chargée.');
  });
});
