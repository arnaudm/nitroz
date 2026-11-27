import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { aFamily, aFamilyStudent, aParent, aStudent } from '@/test/handlers';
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

  it('compte les récompenses à donner dans l’onglet « Récompenses »', async () => {
    const student = aFamilyStudent();
    server.use(
      http.get('/api/accounts/me', () => HttpResponse.json(aParent())),
      http.get('/api/family', () =>
        HttpResponse.json(
          aFamily({
            students: [
              { ...student, full: { ...student.full!, rewardsToGive: [{ label: 'Un film' }] } },
            ],
          }),
        ),
      ),
    );

    renderWithProviders(<FamilyLayout />, { route: '/famille' });

    const tab = await screen.findByRole('link', { name: /^Récompenses/ });
    expect(tab).toHaveAttribute('href', '/famille/recompenses');
    await expect.poll(() => tab.textContent).toMatch(/1\s*à donner/);
  });

  it('n’offre pas les onglets du suivi complet en encouragement', async () => {
    server.use(
      http.get('/api/accounts/me', () => HttpResponse.json(aParent())),
      http.get('/api/family', () =>
        HttpResponse.json(
          aFamily({ students: [aFamilyStudent({ access: 'encouragement', full: null })] }),
        ),
      ),
    );

    renderWithProviders(<FamilyLayout />, { route: '/famille' });

    await screen.findByRole('link', { name: 'Famille' });
    expect(screen.queryByRole('link', { name: /Récompenses/ })).not.toBeInTheDocument();
  });
});
