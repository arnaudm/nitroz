import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { aParent, aStudent, problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import { PublicLayout } from './public-layout';

const header = () => screen.getByRole('banner');

describe('PublicLayout', () => {
  it('propose au visiteur de se connecter ou de créer son compte', async () => {
    server.use(http.get('/api/accounts/me', () => problem(401, '/problems/unauthenticated')));

    renderWithProviders(<PublicLayout />, { route: '/mentions-legales' });

    expect(await screen.findByRole('link', { name: 'Créer mon compte' })).toHaveAttribute(
      'href',
      '/inscription',
    );
    expect(screen.getByRole('link', { name: 'Se connecter' })).toHaveAttribute(
      'href',
      '/connexion',
    );
    expect(screen.getByRole('link', { name: 'Nitroz' })).toHaveAttribute('href', '/');
    expect(screen.queryByRole('link', { name: 'Mon espace' })).not.toBeInTheDocument();
  });

  it('n’affiche aucune action tant que la session n’est pas connue', async () => {
    renderWithProviders(<PublicLayout />, { route: '/mentions-legales' });

    expect(header()).not.toHaveTextContent(/Se connecter|Créer mon compte|Mon espace/);
    expect(await screen.findByRole('link', { name: 'Mon espace' })).toBeInTheDocument();
  });

  it('mène l’élève connecté à son espace, logo compris', async () => {
    server.use(
      http.get('/api/accounts/me', () => HttpResponse.json(aStudent({ onboarded: true }))),
    );

    renderWithProviders(<PublicLayout />, { route: '/mentions-legales' });

    expect(await screen.findByRole('link', { name: 'Mon espace' })).toHaveAttribute(
      'href',
      '/aujourdhui',
    );
    expect(screen.getByRole('link', { name: 'Nitroz' })).toHaveAttribute('href', '/aujourdhui');
    expect(header().querySelector('[data-mascot="tete"]')).not.toBeNull();
    expect(header()).not.toHaveTextContent(/Se connecter|Créer mon compte/);
  });

  it('mène à la bienvenue l’élève qui ne l’a pas finie', async () => {
    renderWithProviders(<PublicLayout />, { route: '/confidentialite' });

    expect(await screen.findByRole('link', { name: 'Mon espace' })).toHaveAttribute(
      'href',
      '/bienvenue',
    );
  });

  it('mène l’adulte à l’espace famille, avec le renard en logo', async () => {
    server.use(http.get('/api/accounts/me', () => HttpResponse.json(aParent())));

    renderWithProviders(<PublicLayout />, { route: '/une-page-inconnue' });

    expect(await screen.findByRole('link', { name: 'Mon espace' })).toHaveAttribute(
      'href',
      '/famille',
    );
    expect(header().querySelector('[data-mascot="tete"]')).not.toBeNull();
  });

  it('traite une session illisible comme un visiteur, sans message d’erreur', async () => {
    server.use(http.get('/api/accounts/me', () => problem(502, 'about:blank')));

    renderWithProviders(<PublicLayout />, { route: '/mentions-legales' });

    expect(await screen.findByRole('link', { name: 'Créer mon compte' })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
