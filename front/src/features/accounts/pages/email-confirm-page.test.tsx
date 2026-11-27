import { screen } from '@testing-library/react';
import { http } from 'msw';
import { describe, expect, it } from 'vitest';

import { problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import { EmailConfirmPage } from './email-confirm-page';

const renderPage = () =>
  renderWithProviders(<EmailConfirmPage />, {
    path: '/compte/adresse/:token',
    route: '/compte/adresse/abc',
  });

describe('EmailConfirmPage', () => {
  it('confirme la nouvelle adresse', async () => {
    renderPage();

    expect(
      await screen.findByRole('heading', { name: 'C’est fait, ton adresse a changé' }),
    ).toBeInTheDocument();
    expect(screen.getByText('leo.nouveau@example.com')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Continuer' })).toHaveAttribute('href', '/aujourdhui');
  });

  it('dit quand le lien a expiré', async () => {
    server.use(
      http.post('/api/accounts/email/confirm', () =>
        problem(410, '/problems/email-change-expired'),
      ),
    );
    renderPage();

    expect(await screen.findByText(/Le lien marche 24 heures/)).toBeInTheDocument();
  });
});
