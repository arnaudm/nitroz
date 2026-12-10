import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http } from 'msw';
import { describe, expect, it } from 'vitest';

import { problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import { SignUpAdultPage } from './signup-adult-page';

const fill = async () => {
  await userEvent.type(screen.getByRole('textbox', { name: 'Votre prénom' }), 'Claire');
  await userEvent.type(
    screen.getByRole('textbox', { name: 'Votre adresse e-mail' }),
    'claire@example.com',
  );
  await userEvent.click(screen.getByRole('checkbox'));
};

describe('SignUpAdultPage', () => {
  it('ne demande ni classe ni adresse de parent', () => {
    renderWithProviders(<SignUpAdultPage />);

    expect(screen.queryByRole('textbox', { name: /parent/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('radio')).not.toBeInTheDocument();
  });

  it('inscrit l’adulte et l’envoie relever sa boîte mail', async () => {
    renderWithProviders(<SignUpAdultPage />);

    await fill();
    await userEvent.click(screen.getByRole('button', { name: 'Recevoir mon lien' }));

    expect(
      await screen.findByRole('heading', { name: 'Regardez votre boîte mail' }),
    ).toBeInTheDocument();
    expect(screen.getByText('claire@example.com')).toBeInTheDocument();
  });

  it('garde le bouton grisé tant que le formulaire n’est pas complet', async () => {
    renderWithProviders(<SignUpAdultPage />);
    const submit = screen.getByRole('button', { name: 'Recevoir mon lien' });

    expect(submit).toBeDisabled();
    await userEvent.type(screen.getByRole('textbox', { name: 'Votre prénom' }), 'Claire');
    expect(submit).toBeDisabled();
    await userEvent.type(
      screen.getByRole('textbox', { name: 'Votre adresse e-mail' }),
      'claire@example.com',
    );
    // la case des données reste à cocher
    expect(submit).toBeDisabled();
    await userEvent.click(screen.getByRole('checkbox'));
    expect(submit).toBeEnabled();
  });

  it('affiche sous le champ l’erreur du serveur', async () => {
    server.use(
      http.post('/api/accounts/signup/adult', () =>
        problem(409, '/problems/role-conflict', [
          {
            path: 'email',
            code: 'role_conflict',
            message: 'Cette adresse est celle d’un compte élève.',
          },
        ]),
      ),
    );
    renderWithProviders(<SignUpAdultPage />);

    await fill();
    await userEvent.click(screen.getByRole('button', { name: 'Recevoir mon lien' }));

    expect(
      await screen.findByText('Cette adresse est celle d’un compte élève.'),
    ).toBeInTheDocument();
  });

  it('signale une panne du serveur', async () => {
    server.use(http.post('/api/accounts/signup/adult', () => problem(500, 'about:blank')));
    renderWithProviders(<SignUpAdultPage />);

    await fill();
    await userEvent.click(screen.getByRole('button', { name: 'Recevoir mon lien' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'L’inscription n’a pas marché. Réessayez dans un instant.',
    );
  });
});
