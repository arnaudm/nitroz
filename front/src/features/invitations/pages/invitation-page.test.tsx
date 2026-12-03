import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { anInvitation, problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import { InvitationPage } from './invitation-page';

const renderPage = () =>
  renderWithProviders(<InvitationPage />, {
    path: '/invitation/:token',
    route: '/invitation/abc',
  });

describe('InvitationPage', () => {
  it('dit au parent ce qu’il verra, enregistre son accord et ouvre l’espace famille', async () => {
    renderPage();

    expect(
      await screen.findByRole('heading', { name: 'Léo a créé son compte pour réviser sa 3ème' }),
    ).toBeInTheDocument();
    expect(screen.getByText('ses réponses et les corrections')).toBeInTheDocument();
    expect(screen.getByText(/prévoir une récompense/)).toBeInTheDocument();
    expect(
      screen.getByText(
        'Léo pourra ajouter des amis sur Nitroz. Ils verront son prénom, son avatar, le nombre de séances de sa semaine et sa série. Jamais ses notes ni ses réponses.',
      ),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Je suis d’accord' }));

    await expect.poll(() => screen.getByTestId('location').textContent).toBe('/famille');
  });

  it('supprime le compte de l’élève quand le parent n’est pas d’accord, après confirmation', async () => {
    let refused = false;
    server.use(
      http.post('/api/invitations/:token/refuse', () => {
        refused = true;
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderPage();

    await userEvent.click(
      await screen.findByRole('button', { name: 'Je ne suis pas d’accord : supprimer son compte' }),
    );
    expect(screen.getByRole('dialog', { name: 'Supprimer le compte de Léo ?' })).toBeVisible();
    expect(refused).toBe(false);
    await userEvent.click(screen.getByRole('button', { name: 'Supprimer son compte' }));

    expect(
      await screen.findByRole('heading', { name: 'Le compte de Léo est supprimé' }),
    ).toBeInTheDocument();
    expect(refused).toBe(true);
  });

  it('dit qui invite et le niveau d’accès quand un adulte a invité', async () => {
    server.use(
      http.get('/api/invitations/:token', () =>
        HttpResponse.json(anInvitation({ consent: false, byStudent: false, access: 'full' })),
      ),
    );
    renderPage();

    expect(
      await screen.findByRole('heading', { name: 'Une invitation à suivre les révisions de Léo' }),
    ).toBeInTheDocument();
    expect(screen.getByText('suivi complet')).toBeInTheDocument();
  });

  it('ne propose pas de refuser une simple invitation', async () => {
    server.use(
      http.get('/api/invitations/:token', () =>
        HttpResponse.json(anInvitation({ consent: false, access: 'encouragement' })),
      ),
    );
    renderPage();

    expect(
      await screen.findByRole('heading', { name: 'Léo vous invite à suivre ses révisions' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Accepter l’invitation' })).toBeInTheDocument();
    expect(screen.queryByText(/supprimer son compte/)).not.toBeInTheDocument();
  });

  it('dit quand l’invitation a expiré', async () => {
    server.use(
      http.get('/api/invitations/:token', () => problem(410, '/problems/invitation-expired')),
    );
    renderPage();

    expect(
      await screen.findByRole('heading', { name: 'Ce lien ne marche plus' }),
    ).toBeInTheDocument();
  });

  it('dit la même chose d’un lien purgé ou remplacé', async () => {
    server.use(
      http.get('/api/invitations/:token', () => problem(404, '/problems/invitation-not-found')),
    );
    renderPage();

    expect(
      await screen.findByRole('heading', { name: 'Ce lien ne marche plus' }),
    ).toBeInTheDocument();
  });

  it('dit quand l’accord n’a pas pu être enregistré', async () => {
    server.use(http.post('/api/invitations/:token/accept', () => problem(500, 'about:blank')));
    renderPage();

    await userEvent.click(await screen.findByRole('button', { name: 'Je suis d’accord' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Ça n’a pas marché');
  });
});
