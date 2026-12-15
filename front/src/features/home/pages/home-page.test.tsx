import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { aFourth, aPrimary, aSecond, aTrack } from '@/test/handlers';

import { server } from '@/test/msw-server';

import { renderWithProviders } from '@/test/render';

import { HomePage } from './home-page';

describe('HomePage', () => {
  it('garde son titre, sans nommer de classe, quand elles ne se chargent pas', async () => {
    server.use(http.get('/api/tracks', () => HttpResponse.json({}, { status: 500 })));
    renderWithProviders(<HomePage />);

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Ton programme, une petite séance à la fois.',
      }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/^(De la|Du|Pour l[ae]) /)).not.toBeInTheDocument();
  });

  it('dit ce qu’est le site et propose de créer un compte', async () => {
    renderWithProviders(<HomePage />);

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Ton programme, une petite séance à la fois.',
      }),
    ).toBeInTheDocument();
    expect(await screen.findByText('Pour la 3ème.')).toBeInTheDocument();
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
    expect(document.title).toBe('Ton programme, une petite séance à la fois · Nitroz');
    expect(
      screen.getByText(/^Deux courtes séances par jour de révision : le site te dit quoi réviser/),
    ).toBeInTheDocument();
  });

  it('nomme la plus jeune et la plus âgée des classes ouvertes', async () => {
    server.use(
      http.get('/api/tracks', () =>
        HttpResponse.json({ tracks: [aTrack(), aFourth(), aPrimary()] }),
      ),
    );

    renderWithProviders(<HomePage />);

    expect(await screen.findByText('Du CM1 à la 3ème.')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Ton programme, une petite séance à la fois.',
      }),
    ).toBeInTheDocument();
    expect(document.title).toBe('Ton programme, une petite séance à la fois · Nitroz');
  });

  it('ne parle du brevet qu’aux classes de collège qui y mènent', async () => {
    server.use(
      http.get('/api/tracks', () =>
        HttpResponse.json({ tracks: [aTrack(), aFourth(), aPrimary()] }),
      ),
    );

    renderWithProviders(<HomePage />);

    expect(await screen.findByText('Pourquoi commencer dès la 4ème ?')).toBeInTheDocument();
    expect(screen.queryByText('Pourquoi commencer dès la CM1 ?')).not.toBeInTheDocument();
    expect(screen.getByText('C’est aussi pour le primaire ?')).toBeInTheDocument();
    expect(screen.getByText(/^Oui\. Le CM1 travaille ses bases en maths,/)).toBeInTheDocument();
  });

  it('va jusqu’à la 2nde, sans lui parler du brevet', async () => {
    server.use(
      http.get('/api/tracks', () =>
        HttpResponse.json({ tracks: [aSecond(), aFourth(), aPrimary()] }),
      ),
    );

    renderWithProviders(<HomePage />);

    expect(await screen.findByText('Du CM1 à la 2nde.')).toBeInTheDocument();
    expect(screen.getByText('Pourquoi commencer dès la 4ème ?')).toBeInTheDocument();
    expect(screen.queryByText(/dès la 2nde/)).not.toBeInTheDocument();
    expect(screen.getByText('Et les autres classes ?')).toBeInTheDocument();
  });

  it('ne dit jamais « brevet » quand seule la 2nde est ouverte', async () => {
    server.use(http.get('/api/tracks', () => HttpResponse.json({ tracks: [aSecond()] })));

    renderWithProviders(<HomePage />);

    expect(await screen.findByText('Pour la 2nde.')).toBeInTheDocument();
    expect(await screen.findByText('SNT')).toBeInTheDocument();
    expect(document.body).not.toHaveTextContent(/brevet/i);
  });

  it('suit les matières du primaire quand une s’ajoute', async () => {
    server.use(
      http.get('/api/tracks', () =>
        HttpResponse.json({
          tracks: [
            aTrack(),
            aPrimary({
              subjects: [
                { code: 'maths', name: 'Mathématiques', chapters: [{ code: 'M01', name: 'Un' }] },
                { code: 'francais', name: 'Français', chapters: [{ code: 'F01', name: 'Deux' }] },
              ],
            }),
          ],
        }),
      ),
    );

    renderWithProviders(<HomePage />);

    expect(
      await screen.findByText(/bases en maths et en français, par petites séances/),
    ).toBeInTheDocument();
    expect(screen.getByText('Et les autres classes ?')).toBeInTheDocument();
  });

  it('ne propose pas la question du primaire quand aucune classe de primaire n’est ouverte', async () => {
    server.use(http.get('/api/tracks', () => HttpResponse.json({ tracks: [aTrack(), aFourth()] })));

    renderWithProviders(<HomePage />);

    expect(await screen.findByText('De la 4ème à la 3ème.')).toBeInTheDocument();
    expect(screen.queryByText('C’est aussi pour le primaire ?')).not.toBeInTheDocument();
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
