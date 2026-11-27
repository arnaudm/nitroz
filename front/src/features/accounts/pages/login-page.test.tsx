import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http } from 'msw';
import { describe, expect, it } from 'vitest';

import { problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import { LoginPage } from './login-page';

describe('LoginPage', () => {
  it('envoie un lien et montre l’écran « Regarde ta boîte mail »', async () => {
    let body: unknown;
    server.use(
      http.post('/api/accounts/login-links', async ({ request }) => {
        body = await request.json();
        return new Response(null, { status: 204 });
      }),
    );
    renderWithProviders(<LoginPage />);
    const submit = screen.getByRole('button', { name: 'Recevoir mon lien' });

    expect(document.title).toBe('Se connecter · Nitroz');
    expect(submit).toBeDisabled();
    await userEvent.type(
      screen.getByRole('textbox', { name: 'Adresse e-mail' }),
      'leo@example.com',
    );
    await userEvent.click(submit);

    expect(
      await screen.findByRole('heading', { name: 'Regarde ta boîte mail' }),
    ).toBeInTheDocument();
    expect(screen.getByText('leo@example.com')).toBeInTheDocument();
    expect(document.title).toBe('Regarde ta boîte mail · Nitroz');
    expect(screen.queryByText(/ton parent/)).not.toBeInTheDocument();
    expect(body).toEqual({ email: 'leo@example.com' });
  });

  it('affiche sous le champ le refus du serveur', async () => {
    server.use(
      http.post('/api/accounts/login-links', () =>
        problem(400, 'urn:igo:validation-failed', [
          {
            path: 'email',
            code: 'invalid_format',
            message: 'Cette adresse n’a pas l’air complète.',
          },
        ]),
      ),
    );
    renderWithProviders(<LoginPage />);

    await userEvent.type(screen.getByRole('textbox', { name: 'Adresse e-mail' }), 'leo@example.c');
    await userEvent.click(screen.getByRole('button', { name: 'Recevoir mon lien' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('pas l’air complète');
  });

  it('signale une erreur serveur', async () => {
    server.use(http.post('/api/accounts/login-links', () => problem(500, 'about:blank')));
    renderWithProviders(<LoginPage />);

    await userEvent.type(
      screen.getByRole('textbox', { name: 'Adresse e-mail' }),
      'leo@example.com',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Recevoir mon lien' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/n’a pas pu être envoyé/);
  });
});
