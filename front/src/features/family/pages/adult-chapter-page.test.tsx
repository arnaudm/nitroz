import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http } from 'msw';
import { describe, expect, it } from 'vitest';

import { problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import { AdultChapterPage } from './adult-chapter-page';

const renderPage = () =>
  renderWithProviders(<AdultChapterPage />, {
    path: '/famille/eleve/:id/chapitre/:code',
    route: '/famille/eleve/1/chapitre/M01',
  });

describe('AdultChapterPage', () => {
  it('montre le cours, le corrigé des feuilles faites et annonce les autres', async () => {
    renderPage();

    expect(await screen.findByText('D’abord les parenthèses.')).toBeInTheDocument();
    expect(document.title).toBe('M01 · Calculs de base : priorités, relatifs, fractions · Nitroz');
    await userEvent.click(screen.getByText('Corrigé de la feuille 1', { selector: 'summary' }));
    expect(screen.getByText('a) 17')).toBeVisible();
    expect(
      screen.getByText('Le corrigé de la feuille 2 s’affichera quand Léo l’aura faite.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'PDF : Fiche de cours' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'PDF : Corrigé de la feuille 1' })).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: 'PDF : Corrigé de la feuille 2' }),
    ).not.toBeInTheDocument();
  });

  it('dit qu’un chapitre n’est pas commencé', async () => {
    server.use(
      http.get('/api/family/students/:id/chapters/:code', () =>
        problem(404, '/problems/chapter-not-started'),
      ),
    );
    renderPage();

    expect(await screen.findByRole('alert')).toHaveTextContent('pas encore commencé');
  });

  it('signale une erreur serveur', async () => {
    server.use(
      http.get('/api/family/students/:id/chapters/:code', () => problem(500, 'about:blank')),
    );
    renderPage();

    expect(await screen.findByRole('alert')).toHaveTextContent('n’a pas pu être chargé');
  });
});
