import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import { AddChildPage } from './add-child-page';

const renderPage = () =>
  renderWithProviders(<AddChildPage />, { route: '/famille/enfant/nouveau' });

const fillForm = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.type(await screen.findByRole('textbox', { name: /Son prénom/ }), 'Lila');
  await user.click(await screen.findByRole('radio', { name: /^3ème/ }));
  await user.click(screen.getByRole('radio', { name: 'Chat' }));
};

describe('AddChildPage', () => {
  it('crée l’enfant et arrive sur son espace', async () => {
    const user = userEvent.setup();
    let body: unknown;
    server.use(
      http.post('/api/family/children', async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({ id: 7, firstName: 'Lila', avatar: 'cat' }, { status: 201 });
      }),
    );
    renderPage();

    await fillForm(user);
    await user.click(screen.getByRole('button', { name: 'Créer son compte' }));

    await waitFor(() =>
      expect(body).toEqual({ firstName: 'Lila', track: '3eme-2026-2027', avatar: 'cat' }),
    );
    await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('/aujourdhui'));
  });

  it('ne demande ni adresse ni mot de passe', async () => {
    renderPage();

    expect(await screen.findByRole('textbox', { name: /Son prénom/ })).toBeInTheDocument();
    expect(screen.queryByRole('textbox', { name: /e-mail/i })).not.toBeInTheDocument();
    expect(document.querySelector('input[type="password"]')).toBeNull();
    expect(document.title).toBe('Ajouter un enfant · Nitroz');
  });

  it('garde le bouton inactif tant qu’un choix manque', async () => {
    const user = userEvent.setup();
    renderPage();

    const submit = await screen.findByRole('button', { name: 'Créer son compte' });
    expect(submit).toBeDisabled();

    await user.type(screen.getByRole('textbox', { name: /Son prénom/ }), 'Lila');
    expect(submit).toBeDisabled();

    await user.click(await screen.findByRole('radio', { name: /^3ème/ }));
    expect(submit).toBeDisabled();

    await user.click(screen.getByRole('radio', { name: 'Chat' }));
    expect(submit).toBeEnabled();
  });

  it('affiche l’erreur du serveur sous le champ', async () => {
    const user = userEvent.setup();
    server.use(
      http.post('/api/family/children', () =>
        problem(400, 'urn:igo:validation-failed', [
          { path: 'firstName', code: 'too_small', message: 'Indiquez son prénom.' },
        ]),
      ),
    );
    renderPage();

    await fillForm(user);
    await user.click(screen.getByRole('button', { name: 'Créer son compte' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Indiquez son prénom.');
  });

  it('dit que la création a échoué quand le serveur tombe', async () => {
    const user = userEvent.setup();
    server.use(http.post('/api/family/children', () => new HttpResponse(null, { status: 500 })));
    renderPage();

    await fillForm(user);
    await user.click(screen.getByRole('button', { name: 'Créer son compte' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Le compte n’a pas pu être créé. Réessayez dans un instant.',
    );
  });
});
