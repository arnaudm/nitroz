import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http } from 'msw';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import { CheckEmailSection } from './check-email-section';

const codeInput = () => screen.getByLabelText(/tape le code/i);

afterEach(() => vi.unstubAllGlobals());

describe('CheckEmailSection', () => {
  it('connecte avec le code et mène à la bienvenue', async () => {
    renderWithProviders(<CheckEmailSection email="leo@example.com" />);
    const submit = screen.getByRole('button', { name: 'Me connecter' });

    await userEvent.type(codeInput(), '12a34');
    expect(codeInput()).toHaveValue('1234');
    expect(submit).toBeDisabled();

    await userEvent.type(codeInput(), '56');
    await userEvent.click(submit);

    expect(await screen.findByTestId('location')).toHaveTextContent('/bienvenue');
  });

  it('met le code en avant dans l’appli installée, où le lien du mail s’ouvrirait ailleurs', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    renderWithProviders(<CheckEmailSection email="leo@example.com" />);

    expect(screen.getByLabelText('Dans l’appli, tape le code du mail')).toBeInTheDocument();
  });

  it('dit quand le code n’est pas le bon', async () => {
    server.use(
      http.post('/api/accounts/login/code', () =>
        problem(400, '/problems/login-code-wrong', [
          { path: 'code', code: 'wrong_code', message: 'Ce n’est pas le bon code.' },
        ]),
      ),
    );
    renderWithProviders(<CheckEmailSection email="leo@example.com" />);

    await userEvent.type(codeInput(), '123456');
    await userEvent.click(screen.getByRole('button', { name: 'Me connecter' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Ce n’est pas le bon code.');
  });

  it('renvoie le lien', async () => {
    let sentTo: unknown;
    server.use(
      http.post('/api/accounts/login-links', async ({ request }) => {
        sentTo = await request.json();
        return new Response(null, { status: 204 });
      }),
    );
    renderWithProviders(<CheckEmailSection email="leo@example.com" />);

    await userEvent.click(screen.getByRole('button', { name: 'Renvoyer le lien' }));

    expect(await screen.findByText(/nouveau lien envoyé/i)).toBeInTheDocument();
    expect(sentTo).toEqual({ email: 'leo@example.com' });
  });

  it('signale un renvoi qui échoue', async () => {
    server.use(http.post('/api/accounts/login-links', () => problem(500, 'about:blank')));
    renderWithProviders(<CheckEmailSection email="leo@example.com" />);

    await userEvent.click(screen.getByRole('button', { name: 'Renvoyer le lien' }));

    expect(await screen.findByText(/n’a pas pu être renvoyé/)).toBeInTheDocument();
  });

  it('dit qu’aucun lien n’est parti quand le quota du jour est atteint', async () => {
    server.use(
      http.post('/api/accounts/login-links', () =>
        problem(429, '/problems/login-links-quota', [
          {
            path: 'email',
            code: 'login_links_quota',
            message: 'Déjà 5 liens envoyés en 24 heures.',
          },
        ]),
      ),
    );
    renderWithProviders(<CheckEmailSection email="leo@example.com" />);

    await userEvent.click(screen.getByRole('button', { name: 'Renvoyer le lien' }));

    expect(await screen.findByText('Déjà 5 liens envoyés en 24 heures.')).toBeInTheDocument();
    expect(screen.queryByText(/nouveau lien envoyé/i)).not.toBeInTheDocument();
  });
});
