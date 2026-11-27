import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { aParent, aStudent } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import { AccountLayout } from './account-layout';

describe('AccountLayout', () => {
  it('garde un élève dans son espace', async () => {
    server.use(
      http.get('/api/accounts/me', () => HttpResponse.json(aStudent({ onboarded: true }))),
    );

    renderWithProviders(<AccountLayout />, { route: '/compte' });

    expect(await screen.findByRole('link', { name: 'Aujourd’hui' })).toBeInTheDocument();
  });

  it('ne met pas un adulte dans l’espace élève', async () => {
    server.use(http.get('/api/accounts/me', () => HttpResponse.json(aParent())));

    renderWithProviders(<AccountLayout />, { route: '/compte' });

    expect(await screen.findByRole('banner')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Aujourd’hui' })).not.toBeInTheDocument();
  });
});
