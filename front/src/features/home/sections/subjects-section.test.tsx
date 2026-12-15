import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { aFourth, aPrimary, aSecond, aTrack } from '@/test/handlers';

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

  it('ouvre sur la classe la mieux fournie, et range les classes de la plus jeune à la plus âgée', async () => {
    server.use(
      http.get('/api/tracks', () =>
        HttpResponse.json({
          tracks: [
            aTrack(),
            aFourth({
              subjects: [
                {
                  code: 'maths',
                  name: 'Mathématiques',
                  chapters: [{ code: 'M01', name: 'Calcul' }],
                },
              ],
            }),
            aPrimary(),
          ],
        }),
      ),
    );
    renderWithProviders(<SubjectsSection />);

    // la 3ème a 3 chapitres, la 4ème 1 et le CM1 1 : c'est elle qui s'ouvre
    const third = await screen.findByRole('button', { name: '3ème' });
    expect(third).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/Les 3 chapitres du brevet 2027/)).toBeInTheDocument();

    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual([
      'CM1',
      '4ème',
      '3ème',
    ]);
  });

  it('dit la matière plutôt que leur nombre quand la classe n’en a qu’une', async () => {
    server.use(
      http.get('/api/tracks', () => HttpResponse.json({ tracks: [aTrack(), aPrimary()] })),
    );
    renderWithProviders(<SubjectsSection />);

    await userEvent.click(await screen.findByRole('button', { name: 'CM1' }));

    expect(
      screen.getByText(
        /Le premier chapitre de mathématiques de CM1\. Les autres matières viendront\./,
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(/dans les 1 matières/)).not.toBeInTheDocument();
  });

  it('change de classe au clic', async () => {
    server.use(http.get('/api/tracks', () => HttpResponse.json({ tracks: [aTrack(), aFourth()] })));
    renderWithProviders(<SubjectsSection />);

    await userEvent.click(await screen.findByRole('button', { name: '4ème' }));

    expect(
      screen.getByText(
        'Les 3 chapitres de 4ème, dans les 2 matières. Ils arrivent au fil de l’année. Chaque point est un chapitre.',
      ),
    ).toBeInTheDocument();
  });

  it('montre la SES et la SNT de la 2nde, dans leur couleur', async () => {
    server.use(http.get('/api/tracks', () => HttpResponse.json({ tracks: [aSecond()] })));
    renderWithProviders(<SubjectsSection />);

    expect(
      await screen.findByText(
        'Les 3 chapitres de 2nde, dans les 3 matières. Ils arrivent au fil de l’année. Chaque point est un chapitre.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByText('SES').closest('[data-m]')).toHaveAttribute('data-m', 'ses');
    expect(screen.getByText('SNT').closest('[data-m]')).toHaveAttribute('data-m', 'snt');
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
