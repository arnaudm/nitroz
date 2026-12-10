import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import type { FriendLink } from '../types';
import { FriendLinkPage } from './friend-link-page';

const aLink = (overrides: Partial<FriendLink> = {}): FriendLink => ({
  code: 'K7P3QX',
  firstName: 'Léo',
  avatar: 'fox',
  relation: 'visitor',
  full: false,
  ...overrides,
});

const renderLink = (link: FriendLink | Response) => {
  server.use(
    http.get('/api/friend-links/:code', () =>
      link instanceof Response ? link : HttpResponse.json(link),
    ),
  );
  return renderWithProviders(<FriendLinkPage />, { path: '/ami/:code', route: '/ami/k7p3qx' });
};

describe('FriendLinkPage', () => {
  it('invite le visiteur à créer son compte, avec le code pour qui en a déjà un', async () => {
    renderLink(aLink());

    expect(
      await screen.findByRole('heading', { name: 'Léo t’invite à réviser sur Nitroz' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Créer mon compte' })).toHaveAttribute(
      'href',
      '/inscription/eleve?ami=K7P3QX',
    );
    expect(screen.getByText('K7P3QX')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Connecte-toi' })).toHaveAttribute(
      'href',
      '/connexion',
    );
  });

  it('laisse l’élève connecté ajouter l’ami', async () => {
    let body: unknown;
    server.use(
      http.post('/api/friends', async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(
          { friend: { id: 3, firstName: 'Léo', avatar: 'fox' }, already: false },
          { status: 201 },
        );
      }),
    );
    renderLink(aLink({ relation: 'none' }));

    await userEvent.click(await screen.findByRole('button', { name: 'Ajouter Léo à mes amis' }));

    expect(
      await screen.findByRole('heading', { name: 'Léo et toi êtes amis.' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Voir mes amis' })).toHaveAttribute(
      'href',
      '/team/amis',
    );
    expect(body).toEqual({ code: 'K7P3QX' });
  });

  it('dit à l’élève qu’ils sont déjà amis, ou que c’est son lien', async () => {
    const { unmount } = renderLink(aLink({ relation: 'friend' }));
    expect(
      await screen.findByRole('heading', { name: 'Léo et toi êtes déjà amis.' }),
    ).toBeInTheDocument();
    unmount();

    renderLink(aLink({ relation: 'self' }));
    expect(await screen.findByRole('heading', { name: 'C’est ton lien' })).toBeInTheDocument();
    expect(screen.getByText('Envoie-le à tes amis.')).toBeInTheDocument();
  });

  it('explique le lien à un adulte, sans rien lui proposer', async () => {
    renderLink(aLink({ relation: 'adult' }));

    expect(
      await screen.findByText('Ce lien sert à un élève pour ajouter un ami sur Nitroz.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('dit quand l’ami a déjà 30 amis', async () => {
    renderLink(aLink({ relation: 'none', full: true }));

    expect(await screen.findByText('Léo a déjà 30 amis sur Nitroz.')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Ajouter Léo à mes amis' }),
    ).not.toBeInTheDocument();
  });

  it('dit qu’un lien inconnu ne marche plus, sans dire s’il a existé', async () => {
    renderLink(problem(404, '/problems/friend-code-unknown'));

    expect(
      await screen.findByRole('heading', { name: 'Ce lien ne marche plus' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Demande à ton ami de te renvoyer le sien.')).toBeInTheDocument();
  });

  it('demande d’attendre après trop d’essais', async () => {
    renderLink(problem(429, '/problems/too-many-attempts'));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Trop d’essais. Réessaie dans une heure.',
    );
  });
});
