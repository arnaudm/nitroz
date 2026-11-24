import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http } from 'msw';
import { describe, expect, it } from 'vitest';

import { problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import { SignUpPage } from './signup-page';

const fill = async () => {
  await userEvent.type(screen.getByRole('textbox', { name: 'Ton prénom' }), 'Léo');
  await userEvent.type(
    screen.getByRole('textbox', { name: 'Ton adresse e-mail' }),
    'leo@example.com',
  );
  await userEvent.type(
    screen.getByRole('textbox', { name: 'L’adresse e-mail d’un parent' }),
    'parent@example.com',
  );
  await userEvent.click(screen.getByRole('checkbox'));
};

describe('SignUpPage', () => {
  it('affiche le programme du parcours ouvert', async () => {
    renderWithProviders(<SignUpPage />);

    expect(await screen.findByText('3ème, 2026-2027')).toBeInTheDocument();
    expect(document.title).toBe('Créer mon compte · Nitroz');
  });

  it('signale les champs obligatoires', () => {
    renderWithProviders(<SignUpPage />);

    for (const name of ['Ton prénom', 'Ton adresse e-mail', 'L’adresse e-mail d’un parent']) {
      expect(screen.getByRole('textbox', { name })).toBeRequired();
    }
    expect(screen.getByRole('checkbox')).toBeRequired();
  });

  it('garde le bouton grisé tant qu’un champ manque', async () => {
    renderWithProviders(<SignUpPage />);
    await screen.findByText('3ème, 2026-2027');
    const submit = screen.getByRole('button', { name: 'Recevoir mon lien' });

    expect(submit).toBeDisabled();
    await userEvent.type(screen.getByRole('textbox', { name: 'Ton prénom' }), 'Léo');
    await userEvent.type(
      screen.getByRole('textbox', { name: 'Ton adresse e-mail' }),
      'leo@example.com',
    );
    await userEvent.type(
      screen.getByRole('textbox', { name: 'L’adresse e-mail d’un parent' }),
      'parent@example.com',
    );
    expect(submit).toBeDisabled();

    await userEvent.click(screen.getByRole('checkbox'));
    expect(submit).toBeEnabled();
  });

  it('envoie le lien et montre l’écran « Regarde ta boîte mail »', async () => {
    let body: unknown;
    server.use(
      http.post('/api/accounts/signup', async ({ request }) => {
        body = await request.json();
        return new Response(null, { status: 204 });
      }),
    );
    renderWithProviders(<SignUpPage />);
    await screen.findByText('3ème, 2026-2027');

    await fill();
    await userEvent.click(screen.getByRole('button', { name: 'Recevoir mon lien' }));

    expect(
      await screen.findByRole('heading', { name: 'Regarde ta boîte mail' }),
    ).toBeInTheDocument();
    expect(screen.getByText('leo@example.com')).toBeInTheDocument();
    expect(screen.getByText('parent@example.com')).toBeInTheDocument();
    expect(body).toEqual({
      firstName: 'Léo',
      email: 'leo@example.com',
      parentEmail: 'parent@example.com',
      track: '3eme-2026-2027',
      dataNoticeRead: true,
    });
  });

  it('ouvre « Tes données » sans perdre ce qui est saisi', async () => {
    renderWithProviders(<SignUpPage />);
    await screen.findByText('3ème, 2026-2027');
    await userEvent.type(screen.getByRole('textbox', { name: 'Ton prénom' }), 'Léo');

    await userEvent.click(screen.getByRole('button', { name: 'ce qu’on fait de mes données' }));
    expect(screen.getByRole('dialog', { name: 'Tes données' })).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'J’ai compris' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByRole('textbox', { name: 'Ton prénom' })).toHaveValue('Léo');
  });

  it('affiche sous le champ le refus du serveur : une personne, un rôle', async () => {
    server.use(
      http.post('/api/accounts/signup', () =>
        problem(409, '/problems/role-conflict', [
          {
            path: 'email',
            code: 'role_conflict',
            message: 'Cette adresse est celle d’un compte parent ou proche.',
          },
        ]),
      ),
    );
    renderWithProviders(<SignUpPage />);
    await screen.findByText('3ème, 2026-2027');

    await fill();
    await userEvent.click(screen.getByRole('button', { name: 'Recevoir mon lien' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Cette adresse est celle d’un compte parent ou proche.',
    );
    expect(screen.getByRole('textbox', { name: 'Ton adresse e-mail' })).toHaveAttribute(
      'aria-invalid',
      'true',
    );
  });

  it('signale une erreur serveur qui ne vise aucun champ', async () => {
    server.use(http.post('/api/accounts/signup', () => problem(500, 'about:blank')));
    renderWithProviders(<SignUpPage />);
    await screen.findByText('3ème, 2026-2027');

    await fill();
    await userEvent.click(screen.getByRole('button', { name: 'Recevoir mon lien' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/n’a pas marché/);
  });
});
