import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { aParent, aStudent } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import { FamilyLayout } from './family-layout';

describe('FamilyLayout', () => {
  it('montre l’onglet « Famille » et le lien vers le compte', async () => {
    server.use(http.get('/api/accounts/me', () => HttpResponse.json(aParent())));

    renderWithProviders(<FamilyLayout />, { route: '/famille' });

    expect(await screen.findByRole('link', { name: 'Famille' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: 'Mon compte' })).toHaveAttribute('href', '/compte');
  });

  it('renvoie un élève vers son espace', async () => {
    server.use(
      http.get('/api/accounts/me', () => HttpResponse.json(aStudent({ onboarded: true }))),
    );

    renderWithProviders(<FamilyLayout />, { route: '/famille' });

    await expect.poll(() => screen.getByTestId('location').textContent).toBe('/aujourdhui');
  });
});
