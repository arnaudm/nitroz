import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { aTrack } from '@/test/handlers';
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

  it('montre une classe à la fois quand deux sont ouvertes', async () => {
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
    renderWithProviders(<SubjectsSection />);

    const fourth = await screen.findByRole('button', { name: '4ème' });
    expect(fourth).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByText(/Les 3 chapitres de 4ème, dans les 2 matières\. Ils arrivent au fil/),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '3ème' }));

    expect(screen.getByText(/Les 3 chapitres du brevet 2027/)).toBeInTheDocument();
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
