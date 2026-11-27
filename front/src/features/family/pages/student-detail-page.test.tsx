import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http } from 'msw';
import { describe, expect, it } from 'vitest';

import { problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import { StudentDetailPage } from './student-detail-page';

const renderPage = () =>
  renderWithProviders(<StudentDetailPage />, {
    path: '/famille/eleve/:id',
    route: '/famille/eleve/1',
  });

describe('StudentDetailPage', () => {
  it('montre chaque chapitre de la matière, chaque essai et chaque réponse', async () => {
    renderPage();

    expect(await screen.findByRole('heading', { name: 'Léo, en détail' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Mathématiques/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByText('Pas encore commencé.')).toBeInTheDocument();
    await userEvent.click(screen.getByText(/Nouveau chapitre/));
    expect(screen.getByText('Essai 1 : 50 %')).toBeVisible();
    expect(screen.getByText('parce que')).toBeVisible();
    expect(screen.getByText('à revoir')).toBeVisible();
    expect(screen.getByText('Il faut dire que la multiplication passe avant.')).toBeVisible();
  });

  it('change de matière', async () => {
    renderPage();

    await userEvent.click(await screen.findByRole('button', { name: /Français/ }));

    expect(screen.getByRole('button', { name: /Français/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.queryByText('Pas encore commencé.')).not.toBeInTheDocument();
  });

  it('dit que le détail se voit en suivi complet', async () => {
    server.use(
      http.get('/api/family/students/:id', () => problem(403, '/problems/full-access-only')),
    );
    renderPage();

    expect(await screen.findByRole('alert')).toHaveTextContent('en suivi complet');
  });
});
