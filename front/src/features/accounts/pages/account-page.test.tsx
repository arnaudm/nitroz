import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { aParent, aStudent, problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import { AccountPage } from './account-page';

const renderPage = () => renderWithProviders(<AccountPage />, { route: '/compte' });

describe('AccountPage', () => {
  it('envoie un lien de confirmation à la nouvelle adresse', async () => {
    let body: unknown;
    server.use(
      http.post('/api/accounts/email', async ({ request }) => {
        body = await request.json();
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderPage();

    const email = await screen.findByRole('textbox', {
      name: 'Tes liens de connexion arrivent ici',
    });
    expect(document.title).toBe('Ton compte · Nitroz');
    expect(email).toHaveValue('leo@example.com');
    const change = screen.getByRole('button', { name: 'Changer d’adresse' });
    expect(change).toBeDisabled();
    await userEvent.clear(email);
    await userEvent.type(email, 'leo.nouveau@example.com');
    await userEvent.click(change);

    expect(await screen.findByText(/Un lien de confirmation est parti vers/)).toHaveTextContent(
      'leo.nouveau@example.com',
    );
    expect(body).toEqual({ email: 'leo.nouveau@example.com' });
  });

  it('affiche sous le champ une adresse déjà prise', async () => {
    server.use(
      http.post('/api/accounts/email', () =>
        problem(409, '/problems/email-taken', [
          { path: 'email', message: 'Cette adresse est déjà celle d’un autre compte.' },
        ]),
      ),
    );
    renderPage();
    const email = await screen.findByRole('textbox', {
      name: 'Tes liens de connexion arrivent ici',
    });
    await userEvent.clear(email);
    await userEvent.type(email, 'parent@example.com');

    await userEvent.click(screen.getByRole('button', { name: 'Changer d’adresse' }));

    expect(
      await screen.findByText('Cette adresse est déjà celle d’un autre compte.'),
    ).toBeVisible();
  });

  it('déconnecte et ramène à l’accueil', async () => {
    renderWithProviders(<AccountPage />, { path: '/compte', route: '/compte' });

    await userEvent.click(await screen.findByRole('button', { name: 'Me déconnecter' }));

    await expect.poll(() => screen.getByTestId('location').textContent).toBe('/');
  });

  it('supprime le compte après confirmation', async () => {
    let deleted = false;
    server.use(
      http.delete('/api/accounts/me', () => {
        deleted = true;
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderWithProviders(<AccountPage />, { path: '/compte', route: '/compte' });

    expect(await screen.findByText(/Tes séances, tes réponses, tes étoiles/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Supprimer mon compte' }));
    expect(deleted).toBe(false);
    await userEvent.click(screen.getByRole('button', { name: 'Confirmer : tout supprimer' }));

    await expect.poll(() => screen.getByTestId('location').textContent).toBe('/');
    expect(deleted).toBe(true);
  });

  it('dit à un adulte que les élèves gardent tout', async () => {
    server.use(http.get('/api/accounts/me', () => HttpResponse.json(aParent())));
    renderPage();

    expect(await screen.findByText(/Vous ne suivez plus personne/)).toBeInTheDocument();
  });

  it('dit quand la suppression a échoué', async () => {
    server.use(
      http.get('/api/accounts/me', () => HttpResponse.json(aStudent({ onboarded: true }))),
      http.delete('/api/accounts/me', () => problem(500, 'about:blank')),
    );
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: 'Supprimer mon compte' }));

    await userEvent.click(screen.getByRole('button', { name: 'Confirmer : tout supprimer' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('n’a pas pu être supprimé');
  });
});
