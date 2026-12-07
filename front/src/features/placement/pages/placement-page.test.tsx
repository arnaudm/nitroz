import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { aPlacement, problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import { PlacementPage } from './placement-page';

describe('PlacementPage', () => {
  it('présente le bilan avant de commencer, sans en faire un contrôle', async () => {
    renderWithProviders(<PlacementPage />);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Faisons le point' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'C’est parti' })).toBeInTheDocument();
    // l'écran n'annonce pas ce qu'il n'est pas : ni contrôle, ni note, ni erreurs
    expect(screen.queryByText(/contrôle|note|erreur/i)).not.toBeInTheDocument();
  });

  it('enchaîne les exercices un par un', async () => {
    const user = userEvent.setup();
    renderWithProviders(<PlacementPage />);

    await user.click(await screen.findByRole('button', { name: 'C’est parti' }));

    expect(await screen.findByText('Exercice 1 : Des calculs tout simples')).toBeInTheDocument();
    expect(screen.getByText('Exercice 1 sur 2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Exercice suivant' })).toBeInTheDocument();
  });

  it('reprend au premier exercice pas encore envoyé', async () => {
    server.use(
      http.get('/api/placement/current', () => HttpResponse.json(aPlacement({ done: [1] }))),
    );
    renderWithProviders(<PlacementPage />);

    expect(await screen.findByText('Exercice 2 : Les doubles')).toBeInTheDocument();
    expect(screen.getByText('Exercice 2 sur 2')).toBeInTheDocument();
  });

  it('dit par où commencer dès le dernier exercice envoyé, sans clic de plus', async () => {
    server.use(
      http.get('/api/placement/current', () => HttpResponse.json(aPlacement({ done: [1, 2] }))),
      http.post('/api/placement/current/finish', () =>
        HttpResponse.json({
          chapter: {
            code: 'M0a',
            title: 'Les calculs qui viennent tout seuls',
            subject: 'maths',
            subjectName: 'Mathématiques',
          },
        }),
      ),
    );
    renderWithProviders(<PlacementPage />);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'C’est noté, merci !' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Les calculs qui viennent tout seuls')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Voir ma première séance' })).toHaveAttribute(
      'href',
      '/aujourdhui',
    );
  });

  it('mène aux séances quand il n’y a pas de bilan à passer', async () => {
    server.use(http.get('/api/placement/current', () => problem(404, '/problems/no-placement')));
    renderWithProviders(<PlacementPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent(/pas de point à faire/);
    expect(screen.getByRole('link', { name: 'Aller à mes séances' })).toBeInTheDocument();
  });

  it('propose de réessayer quand le serveur refuse de terminer', async () => {
    server.use(
      http.get('/api/placement/current', () => HttpResponse.json(aPlacement({ done: [1, 2] }))),
      http.post('/api/placement/current/finish', () =>
        problem(409, '/problems/incomplete-placement'),
      ),
    );
    renderWithProviders(<PlacementPage />);

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(/n’a pas pu aboutir/));
    expect(screen.getByRole('button', { name: 'Voir par où commencer' })).toBeInTheDocument();
  });
});
