import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import { MyFamilyPage } from './my-family-page';

const renderPage = () => renderWithProviders(<MyFamilyPage />, { route: '/reglages/famille' });

describe('MyFamilyPage', () => {
  it('liste les adultes qui suivent l’élève ; le parent de l’inscription ne se change pas', async () => {
    renderPage();

    expect(await screen.findByText('parent@example.com')).toBeInTheDocument();
    expect(document.title).toBe('Ta famille · Nitroz');
    expect(screen.getByText(/Parent donné à l’inscription/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /parent@example.com/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Renvoyer : mamie@example.com' })).toBeVisible();
  });

  it('invite un adulte en choisissant son niveau', async () => {
    let body: unknown;
    server.use(
      http.post('/api/followers', async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(
          {
            id: 9,
            email: 'tonton@example.com',
            access: 'full',
            status: 'invited',
            consent: false,
            expired: false,
          },
          { status: 201 },
        );
      }),
    );
    renderPage();

    await userEvent.type(
      await screen.findByRole('textbox', { name: 'Son adresse e-mail' }),
      'tonton@example.com',
    );
    await userEvent.click(screen.getByRole('radio', { name: 'Suivi complet' }));
    await userEvent.click(screen.getByRole('button', { name: 'Envoyer l’invitation' }));

    expect(await screen.findByText('Invitation envoyée à tonton@example.com')).toBeInTheDocument();
    expect(body).toEqual({ email: 'tonton@example.com', access: 'full' });
  });

  it('affiche sous le champ l’adresse d’un compte élève', async () => {
    server.use(
      http.post('/api/followers', () =>
        problem(409, '/problems/role-conflict', [
          {
            path: 'email',
            message:
              'Cette adresse est celle d’un compte élève : elle ne peut pas suivre un autre élève.',
          },
        ]),
      ),
    );
    renderPage();
    await userEvent.type(
      await screen.findByRole('textbox', { name: 'Son adresse e-mail' }),
      'copain@example.com',
    );

    await userEvent.click(screen.getByRole('button', { name: 'Envoyer l’invitation' }));

    expect(await screen.findByText(/celle d’un compte élève/)).toBeInTheDocument();
  });

  it('change le niveau et annule une invitation après confirmation', async () => {
    const calls: string[] = [];
    server.use(
      http.patch('/api/followers/:id', async ({ params, request }) => {
        calls.push(`patch ${params.id} ${JSON.stringify(await request.json())}`);
        return HttpResponse.json({});
      }),
      http.delete('/api/followers/:id', ({ params }) => {
        calls.push(`delete ${params.id}`);
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderPage();

    await userEvent.click(
      await screen.findByRole('button', { name: 'Passer en suivi complet : mamie@example.com' }),
    );
    await userEvent.click(screen.getByRole('button', { name: 'Annuler : mamie@example.com' }));
    const dialog = screen.getByRole('dialog', { name: 'Annuler l’invitation ?' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Oui' }));

    await expect.poll(() => calls).toEqual(['patch 2 {"access":"full"}', 'delete 2']);
  });

  it('dit qu’une invitation vient déjà de repartir', async () => {
    server.use(
      http.post('/api/followers/:id/resend', () => problem(429, '/problems/resent-recently')),
    );
    renderPage();

    await userEvent.click(
      await screen.findByRole('button', { name: 'Renvoyer : mamie@example.com' }),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent('il y a moins d’une heure');
  });

  it('dit quand la famille n’a pas pu être chargée', async () => {
    server.use(http.get('/api/followers', () => problem(500, 'about:blank')));
    renderPage();

    expect(await screen.findByRole('alert')).toHaveTextContent('n’a pas pu être chargée');
  });
});
