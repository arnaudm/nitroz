import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/test/render';

import { HomePage } from './home-page';

describe('HomePage', () => {
  it('dit ce qu’est le site et propose de créer un compte', async () => {
    renderWithProviders(<HomePage />);

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Tout le programme de 3ème, par petites séances.',
      }),
    ).toBeInTheDocument();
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
