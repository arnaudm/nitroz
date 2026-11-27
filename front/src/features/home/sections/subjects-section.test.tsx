import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import { SubjectsSection } from './subjects-section';

describe('SubjectsSection', () => {
  it('liste les matières du parcours ouvert, avec leur nombre de chapitres', async () => {
    renderWithProviders(<SubjectsSection />);

    expect(screen.getByText(/chargement/i)).toBeInTheDocument();
    expect(await screen.findByText('Mathématiques')).toBeInTheDocument();
    expect(screen.getByText('2 chapitres')).toBeInTheDocument();
    expect(screen.getByText('1 chapitre')).toBeInTheDocument();
    expect(
      screen.getByText(/Les 3 chapitres du brevet 2027, dans les 2 matières/),
    ).toBeInTheDocument();
    expect(
      screen.getByTitle('M01 · Relatifs, fractions, priorités opératoires'),
    ).toBeInTheDocument();
  });

  it('signale une erreur serveur au lieu de charger sans fin', async () => {
    server.use(
      http.get('/api/tracks', () =>
        HttpResponse.json(
          { type: 'about:blank', title: 'Internal Server Error', status: 500 },
          { status: 500 },
        ),
      ),
    );

    renderWithProviders(<SubjectsSection />);

    expect(await screen.findByRole('alert')).toHaveTextContent(/n’a pas pu être chargée/);
  });
});
