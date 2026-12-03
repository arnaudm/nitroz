import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import type { FriendList } from '../types';
import { FriendsPage } from './friends-page';

const someFriends = (overrides: Partial<FriendList> = {}): FriendList => ({
  code: 'K7P3QX',
  friends: [
    { id: 4, firstName: 'Malik', avatar: 'panda' },
    { id: 9, firstName: 'Zoé', avatar: 'cat' },
  ],
  ...overrides,
});

const renderFriends = (list: FriendList = someFriends()) => {
  server.use(http.get('/api/friends', () => HttpResponse.json(list)));
  return renderWithProviders(<FriendsPage />);
};

describe('FriendsPage', () => {
  it('montre mon lien, mon code et mes amis', async () => {
    renderFriends();

    expect(await screen.findByText('K7P3QX')).toBeInTheDocument();
    expect(screen.getByText(`${window.location.origin}/ami/K7P3QX`)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Tes amis (2)' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Retirer Zoé' })).toBeInTheDocument();
    expect(document.title).toBe('Mes amis · Nitroz');
  });

  it('copie le lien quand l’appareil ne sait pas partager', async () => {
    const user = userEvent.setup();
    renderFriends();

    await user.click(await screen.findByRole('button', { name: 'Partager mon lien' }));

    expect(await screen.findByText('Lien copié')).toBeInTheDocument();
    expect(await navigator.clipboard.readText()).toBe(`${window.location.origin}/ami/K7P3QX`);
  });

  it('invite à envoyer son lien tant qu’il n’y a pas d’ami', async () => {
    renderFriends(someFriends({ friends: [] }));

    expect(
      await screen.findByText('Pas encore d’amis ici. Envoie ton lien à ceux qui révisent aussi.'),
    ).toBeInTheDocument();
  });

  it('ajoute un ami par son code', async () => {
    let body: unknown;
    server.use(
      http.post('/api/friends', async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(
          { friend: { id: 12, firstName: 'Inès', avatar: 'owl' }, already: false },
          { status: 201 },
        );
      }),
    );
    renderFriends();

    await userEvent.type(await screen.findByRole('textbox', { name: 'Son code' }), 'ab23cd');
    await userEvent.click(screen.getByRole('button', { name: 'Ajouter' }));

    expect(await screen.findByText('Inès et toi êtes amis.')).toBeInTheDocument();
    expect(body).toEqual({ code: 'ab23cd' });
  });

  it('dit sous le champ quand le code ne marche pas', async () => {
    server.use(
      http.post('/api/friends', () =>
        problem(404, '/problems/friend-code-unknown', [
          {
            path: 'code',
            code: 'friend-code-unknown',
            message: 'Ce code ne marche pas. Vérifie-le avec ton ami.',
          },
        ]),
      ),
    );
    renderFriends();

    await userEvent.type(await screen.findByRole('textbox', { name: 'Son code' }), 'AAAAAA');
    await userEvent.click(screen.getByRole('button', { name: 'Ajouter' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Ce code ne marche pas. Vérifie-le avec ton ami.',
    );
  });

  it('retire un ami après confirmation', async () => {
    let removed = '';
    server.use(
      http.delete('/api/friends/:id', ({ params }) => {
        removed = String(params.id);
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderFriends();

    await userEvent.click(await screen.findByRole('button', { name: 'Retirer Zoé' }));
    const dialog = screen.getByRole('dialog', { name: 'Retirer Zoé de tes amis ?' });
    expect(within(dialog).getByText('Nitroz ne le dit pas à Zoé.')).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Retirer' }));

    await expect.poll(() => removed).toBe('9');
  });

  it('change le lien après confirmation', async () => {
    let renewed = false;
    server.use(
      http.post('/api/friends/code', () => {
        renewed = true;
        return HttpResponse.json({ code: 'NEW234' });
      }),
    );
    renderFriends();

    await userEvent.click(await screen.findByRole('button', { name: 'Changer mon lien' }));
    const dialog = screen.getByRole('dialog', { name: 'Changer mon lien ?' });
    expect(
      within(dialog).getByText('L’ancien lien ne marchera plus. Tes amis restent tes amis.'),
    ).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Changer mon lien' }));

    await expect.poll(() => renewed).toBe(true);
  });

  it('signale une erreur serveur', async () => {
    server.use(http.get('/api/friends', () => problem(500, '/problems/internal')));
    renderWithProviders(<FriendsPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Tes amis n’ont pas pu être chargés.',
    );
  });
});
