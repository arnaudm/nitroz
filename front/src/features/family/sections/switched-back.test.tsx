import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import { SwitchedBack } from './switched-back';

const renderControl = (childFirstName: string | null = 'Lila') =>
  renderWithProviders(<SwitchedBack childFirstName={childFirstName} />, {
    route: '/aujourdhui',
  });

const control = () => screen.getByRole('button', { name: /Vous êtes dans l’espace de/ });

describe('SwitchedBack', () => {
  it('dit de qui c’est l’espace, et comment en sortir', () => {
    renderControl();

    expect(control()).toHaveAccessibleName('Vous êtes dans l’espace de Lila. Quitter son espace');
    expect(screen.getByText('Quitter')).toBeInTheDocument();
  });

  it('tient dans l’en-tête : aucune bande à part', () => {
    const { container } = renderControl();

    // l'écran appartient à l'enfant : le repère d'adulte ne lui prend pas de hauteur
    expect(container.querySelectorAll('p:not(.sr-only)')).toHaveLength(0);
  });

  it('ramène l’adulte à son espace', async () => {
    const user = userEvent.setup();
    let left = false;
    server.use(
      http.post('/api/family/children/leave', () => {
        left = true;
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderControl();

    await user.click(control());

    await waitFor(() => expect(left).toBe(true));
    await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('/famille'));
  });

  it('signale que le retour n’a pas marché', async () => {
    const user = userEvent.setup();
    server.use(
      http.post('/api/family/children/leave', () => new HttpResponse(null, { status: 500 })),
    );
    renderControl();

    await user.click(control());

    // le routeur de test porte lui aussi un <output>
    expect(
      await screen.findByText('Le retour n’a pas marché. Réessayez dans un instant.'),
    ).toHaveRole('status');
  });
});
