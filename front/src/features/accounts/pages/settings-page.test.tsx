import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { aStudent, problem, someSettings } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import type { Settings } from '../types';
import { SettingsPage } from './settings-page';

const renderPage = () => renderWithProviders(<SettingsPage />, { route: '/reglages' });

describe('SettingsPage', () => {
  it('n’offre ni « Ma famille » ni « Mon compte » dans l’espace d’un enfant', async () => {
    // un compte rattaché n'a ni adresse, ni session, ni suppression à lui (US-58)
    server.use(
      http.get('/api/accounts/me', () =>
        HttpResponse.json(aStudent({ actingFor: { childFirstName: 'Lila' } })),
      ),
    );
    renderPage();

    await screen.findByRole('textbox', { name: /Prénom/ });
    expect(screen.queryByRole('link', { name: /Ma famille/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Mon compte/ })).not.toBeInTheDocument();
  });

  it('offre « Ma famille » et « Mon compte » à l’élève qui est chez lui', async () => {
    renderPage();

    await screen.findByRole('textbox', { name: /Prénom/ });
    expect(screen.getByRole('link', { name: /Ma famille/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Mon compte/ })).toBeInTheDocument();
  });

  it('affiche les réglages et enregistre les changements', async () => {
    let body: Settings | undefined;
    server.use(
      http.put('/api/accounts/settings', async ({ request }) => {
        body = (await request.json()) as Settings;
        return HttpResponse.json(body);
      }),
    );
    renderPage();

    const firstName = await screen.findByRole('textbox', { name: /Prénom/ });
    expect(document.title).toBe('Tes réglages · Nitroz');
    expect(screen.getByText('3ème')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'contact@nitroz.fr' })).toHaveAttribute(
      'href',
      'mailto:contact@nitroz.fr',
    );
    expect(firstName).toHaveValue('Léo');
    expect(screen.getByRole('radio', { name: 'Renard' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'samedi' })).not.toBeChecked();

    await userEvent.clear(firstName);
    await userEvent.type(firstName, 'Léon');
    await userEvent.click(screen.getByRole('radio', { name: 'Panda' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'samedi' }));
    await userEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));

    expect(await screen.findByText('Enregistré')).toBeInTheDocument();
    expect(body).toEqual({
      firstName: 'Léon',
      avatar: 'panda',
      days: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'],
    });
  });

  it('demande au moins un jour', async () => {
    server.use(
      http.get('/api/accounts/settings', () => HttpResponse.json(someSettings({ days: ['mon'] }))),
    );
    renderPage();

    await userEvent.click(await screen.findByRole('checkbox', { name: 'lundi' }));

    expect(screen.getByRole('button', { name: 'Enregistrer' })).toBeDisabled();
  });

  it('affiche l’erreur du serveur sous le prénom', async () => {
    server.use(
      http.put('/api/accounts/settings', () =>
        problem(400, '/problems/validation', [
          { path: 'firstName', message: 'Indique ton prénom.' },
        ]),
      ),
    );
    renderPage();

    await userEvent.click(await screen.findByRole('button', { name: 'Enregistrer' }));

    expect(await screen.findByText('Indique ton prénom.')).toBeInTheDocument();
  });

  it('dit quand les réglages n’ont pas pu être chargés', async () => {
    server.use(http.get('/api/accounts/settings', () => problem(500, 'about:blank')));
    renderPage();

    expect(await screen.findByRole('alert')).toHaveTextContent('n’ont pas pu être chargés');
  });

  it('ne mène plus à « Mes amis », passé dans « Ma team »', async () => {
    renderPage();

    expect(await screen.findByRole('link', { name: /Mon compte/ })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Mes amis/ })).not.toBeInTheDocument();
  });

  it('mène à « Mon compte »', async () => {
    renderPage();

    expect(await screen.findByRole('link', { name: /Mon compte/ })).toHaveAttribute(
      'href',
      '/compte',
    );
  });
});
