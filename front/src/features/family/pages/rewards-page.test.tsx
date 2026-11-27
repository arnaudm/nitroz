import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import { RewardsPage } from './rewards-page';

const renderPage = () => renderWithProviders(<RewardsPage />, { route: '/famille/recompenses' });

describe('RewardsPage', () => {
  it('liste les récompenses atteintes et à venir', async () => {
    renderPage();

    expect(
      await screen.findByRole('heading', { name: 'Les récompenses de Léo' }),
    ).toBeInTheDocument();
    expect(document.title).toBe('Récompenses · Nitroz');
    expect(screen.getByText('Léo a terminé 12 séances depuis son inscription.')).toBeVisible();
    expect(screen.getByText('Dans 3 séances, à la 15e')).toBeVisible();
    expect(screen.getByText(/Atteinte le 25 novembre, à la 10e séance/)).toBeVisible();
  });

  it('prévoit une récompense à partir d’une idée', async () => {
    let body: unknown;
    server.use(
      http.post('/api/rewards', async ({ request }) => {
        body = await request.json();
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderPage();

    await userEvent.click(await screen.findByRole('button', { name: 'Choisir le repas' }));
    await userEvent.selectOptions(
      screen.getByRole('combobox', { name: 'Dans combien de séances ?' }),
      '20',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Ajouter la récompense' }));

    expect(await screen.findByText('Récompense ajoutée')).toBeInTheDocument();
    expect(body).toEqual({ studentId: 1, label: 'Choisir le repas', sessions: 20 });
  });

  it('marque une récompense comme donnée et en retire une à venir', async () => {
    const calls: string[] = [];
    server.use(
      http.post('/api/rewards/:id/given', ({ params }) => {
        calls.push(`given ${params.id}`);
        return new HttpResponse(null, { status: 204 });
      }),
      http.delete('/api/rewards/:id', ({ params }) => {
        calls.push(`delete ${params.id}`);
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderPage();

    await userEvent.click(
      await screen.findByRole('button', { name: 'Marquer comme donnée : Une sortie au choix' }),
    );
    await userEvent.click(
      screen.getByRole('button', { name: 'Retirer : Choisir le film du soir' }),
    );

    await expect.poll(() => calls).toEqual(['given 3', 'delete 4']);
  });

  it('affiche l’erreur du serveur sous le libellé', async () => {
    server.use(
      http.post('/api/rewards', () =>
        problem(400, '/problems/validation', [
          { path: 'label', message: '60 caractères au plus.' },
        ]),
      ),
    );
    renderPage();
    await userEvent.type(await screen.findByRole('textbox', { name: 'La récompense' }), 'Un film');

    await userEvent.click(screen.getByRole('button', { name: 'Ajouter la récompense' }));

    expect(await screen.findByText('60 caractères au plus.')).toBeInTheDocument();
  });

  it('dit quand les récompenses n’ont pas pu être chargées', async () => {
    server.use(http.get('/api/rewards', () => problem(500, 'about:blank')));
    renderPage();

    expect(await screen.findByRole('alert')).toHaveTextContent('n’ont pas pu être chargées');
  });

  it('explique qu’en encouragement on ne prévoit pas de récompense', async () => {
    server.use(http.get('/api/rewards', () => HttpResponse.json({ students: [] })));
    renderPage();

    expect(await screen.findByText(/se prévoient en suivi complet/)).toBeInTheDocument();
  });
});
