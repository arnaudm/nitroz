import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { aStudent, problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import { WelcomePage } from './welcome-page';

const renderPage = () => renderWithProviders(<WelcomePage />, { route: '/bienvenue' });

describe('WelcomePage', () => {
  it('fait choisir l’avatar, puis les jours, et mène à « Aujourd’hui »', async () => {
    let body: unknown;
    server.use(
      http.post('/api/accounts/onboarding', async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(aStudent({ avatar: 'panda', onboarded: true }));
      }),
    );
    renderPage();

    expect(await screen.findByText('Salut Léo ! Choisis ton avatar')).toBeInTheDocument();
    expect(document.title).toBe('Choisis ton avatar · Nitroz');
    const next = screen.getByRole('button', { name: 'Suivant' });
    expect(next).toBeDisabled();
    await userEvent.click(screen.getByRole('radio', { name: 'Panda' }));
    await userEvent.click(next);

    expect(screen.getByText('Quels jours veux-tu réviser ?')).toBeInTheDocument();
    expect(document.title).toBe('Tes jours de révision · Nitroz');
    expect(screen.getByRole('checkbox', { name: 'lundi' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'samedi' })).not.toBeChecked();
    await userEvent.click(screen.getByRole('checkbox', { name: 'mardi' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'samedi' }));
    await userEvent.click(screen.getByRole('button', { name: 'C’est parti' }));

    await expect.poll(() => screen.getByTestId('location').textContent).toBe('/aujourdhui');
    expect(body).toEqual({ avatar: 'panda', days: ['mon', 'wed', 'thu', 'fri', 'sat'] });
  });

  it('demande au moins un jour', async () => {
    renderPage();
    await userEvent.click(await screen.findByRole('radio', { name: 'Robot' }));
    await userEvent.click(screen.getByRole('button', { name: 'Suivant' }));

    for (const day of ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi']) {
      await userEvent.click(screen.getByRole('checkbox', { name: day }));
    }

    expect(screen.getByRole('button', { name: 'C’est parti' })).toBeDisabled();
  });

  it('signale un enregistrement qui échoue', async () => {
    server.use(http.post('/api/accounts/onboarding', () => problem(500, 'about:blank')));
    renderPage();
    await userEvent.click(await screen.findByRole('radio', { name: 'Chat' }));
    await userEvent.click(screen.getByRole('button', { name: 'Suivant' }));

    await userEvent.click(screen.getByRole('button', { name: 'C’est parti' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/n’ont pas pu être enregistrés/);
  });

  it('renvoie un élève déjà accueilli vers « Aujourd’hui »', async () => {
    server.use(
      http.get('/api/accounts/me', () => HttpResponse.json(aStudent({ onboarded: true }))),
    );

    renderPage();

    await expect.poll(() => screen.getByTestId('location').textContent).toBe('/aujourdhui');
  });
});
