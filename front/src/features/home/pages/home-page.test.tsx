import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { aTrack } from '@/test/handlers';
import { server } from '@/test/msw-server';

import { renderWithProviders } from '@/test/render';

import { HomePage } from './home-page';

describe('HomePage', () => {
  it('garde un titre quand les classes ne se chargent pas', async () => {
    server.use(http.get('/api/tracks', () => HttpResponse.json({}, { status: 500 })));
    renderWithProviders(<HomePage />);

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Tout ton programme, par petites séances.',
      }),
    ).toBeInTheDocument();
  });

  it('dit ce qu’est le site et propose de créer un compte', async () => {
    renderWithProviders(<HomePage />);

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Tout le programme de 3ème, par petites séances.',
      }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Gratuit cette année|saison pilote/)).not.toBeInTheDocument();
    expect(screen.getByText('Oui.')).toBeInTheDocument();
    expect(screen.queryByText(/4ème/)).not.toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Créer mon compte' })[0]).toHaveAttribute(
      'href',
      '/inscription',
    );
    expect(screen.getByRole('link', { name: 'J’ai déjà un compte' })).toHaveAttribute(
      'href',
      '/connexion',
    );
    expect(await screen.findByText('Mathématiques')).toBeInTheDocument();
    expect(document.title).toBe('Tout le programme de 3ème, par petites séances · Nitroz');
    expect(
      screen.getByText(/^Deux courtes séances par jour de révision : le site te dit quoi réviser/),
    ).toBeInTheDocument();
  });

  it('nomme les deux classes quand la 4ème est ouverte', async () => {
    server.use(
      http.get('/api/tracks', () =>
        HttpResponse.json({
          tracks: [
            aTrack(),
            aTrack({
              code: '4eme-2026-2027',
              name: '4ème, 2026-2027',
              programme: '4ème',
              exam: '',
            }),
          ],
        }),
      ),
    );

    renderWithProviders(<HomePage />);

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Révise ta 4ème ou ta 3ème, par petites séances.',
      }),
    ).toBeInTheDocument();
    expect(document.title).toBe('Révise ta 4ème ou ta 3ème, par petites séances · Nitroz');
    expect(screen.queryByText(/Gratuit cette année|saison pilote/)).not.toBeInTheDocument();
    expect(screen.getByText('Pourquoi commencer dès la 4ème ?')).toBeInTheDocument();
    expect(screen.getByText('Et les autres classes ?')).toBeInTheDocument();
  });

  it('montre un exercice corrigé, présenté comme un exemple', () => {
    renderWithProviders(<HomePage />);

    const example = screen.getByRole('figure');
    expect(example).toHaveTextContent('Exemple d’exercice');
    expect(example).toHaveTextContent('Développe 3(x + 2)');
    expect(example).toHaveTextContent('Juste !');
  });

  it('donne les raisons en tuiles et les trois étoiles sur une frise', () => {
    renderWithProviders(<HomePage />);

    expect(screen.getByText('Pas de chrono')).toBeInTheDocument();
    expect(screen.getByText('Corrigé tout de suite')).toBeInTheDocument();
    for (const when of ['Jour 1', '2 jours après', '1 semaine après']) {
      expect(screen.getByText(when)).toBeInTheDocument();
    }
  });

  it('présente la récompense et le suivi des parents comme des exemples', () => {
    renderWithProviders(<HomePage />);

    expect(screen.getByRole('heading', { name: 'Tes parents t’encouragent' })).toBeInTheDocument();
    expect(screen.getByText('Exemple')).toBeInTheDocument();
    expect(screen.getByText('Ce que voient tes parents')).toBeInTheDocument();
  });

  it('ne montre pas le nombre de chapitres en accroche', () => {
    renderWithProviders(<HomePage />);

    expect(screen.queryByText(/^\d+ chapitres, \d+ matières/)).not.toBeInTheDocument();
  });

  it('ne promet pas de durée', () => {
    renderWithProviders(<HomePage />);

    expect(document.body.textContent).not.toMatch(/\d+\s*min/);
  });

  it('ne montre ni progression ni coffre à un visiteur', () => {
    renderWithProviders(<HomePage />);

    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    expect(screen.queryByText(/prochain coffre/i)).not.toBeInTheDocument();
  });
});
