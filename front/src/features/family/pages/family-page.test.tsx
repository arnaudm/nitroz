import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { aFamily, aFamilyStudent, problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import { FamilyPage } from './family-page';

const renderPage = () => renderWithProviders(<FamilyPage />, { route: '/famille' });

describe('FamilyPage', () => {
  it('montre où en est l’élève : semaine, série, récompense, blocages, points pas compris, séances', async () => {
    renderPage();

    const leo = await screen.findByRole('article', { name: 'Léo' });
    expect(document.title).toBe('La famille · Nitroz');
    expect(within(leo).getByText('3ème, 2026-2027 · Brevet 2027')).toBeInTheDocument();
    expect(within(leo).getByText('6 séances sur 10')).toBeInTheDocument();
    expect(within(leo).getByText('12 séances')).toBeInTheDocument();
    expect(within(leo).getByText('Sa série')).toBeInTheDocument();
    expect(within(leo).getByText(/Léo peut encore manquer un jour/)).toBeInTheDocument();
    expect(within(leo).getByText('Choisir le film du soir')).toBeInTheDocument();
    expect(within(leo).getByText('Dans 3 séances.')).toBeInTheDocument();
    expect(within(leo).getByText(/3 essais sans réussir \(60 %\)/)).toBeInTheDocument();
    expect(within(leo).getByText(/Dans quel ordre calculer \?/)).toBeInTheDocument();
    expect(within(leo).getByText('90 %')).toBeInTheDocument();
    expect(within(leo).getByText('12 chapitres de retard sur la cible')).toBeInTheDocument();
    expect(within(leo).getByText('Ses amis sur Nitroz :').parentElement).toHaveTextContent(
      'Ses amis sur Nitroz : Malik, Zoé',
    );
  });

  it('marque un point pas compris comme vu', async () => {
    let seen = '';
    server.use(
      http.post('/api/family/confusions/:id/seen', ({ params }) => {
        seen = String(params.id);
        server.use(
          http.get('/api/family', () => {
            const student = aFamilyStudent();
            const full = student.full!;
            return HttpResponse.json(
              aFamily({
                students: [
                  {
                    ...student,
                    full: { ...full, confusions: [{ ...full.confusions[0], seen: true }] },
                  },
                ],
              }),
            );
          }),
        );
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderPage();

    await userEvent.click(
      await screen.findByRole('button', { name: 'Marquer comme vu : Dans quel ordre calculer ?' }),
    );

    expect(await screen.findByText('vu')).toBeInTheDocument();
    expect(seen).toBe('7');
  });

  it('montre les récompenses atteintes, à donner', async () => {
    const student = aFamilyStudent();
    server.use(
      http.get('/api/family', () =>
        HttpResponse.json(
          aFamily({
            students: [
              { ...student, full: { ...student.full!, rewardsToGive: [{ label: 'Une sortie' }] } },
            ],
          }),
        ),
      ),
    );
    renderPage();

    expect(await screen.findByText('Léo a atteint sa récompense')).toBeInTheDocument();
    expect(screen.getByText('« Une sortie » : à donner.')).toBeInTheDocument();
  });

  it('s’en tient à la semaine, la série et les étoiles en encouragement', async () => {
    server.use(
      http.get('/api/family', () =>
        HttpResponse.json(
          aFamily({ students: [aFamilyStudent({ access: 'encouragement', full: null })] }),
        ),
      ),
    );
    renderPage();

    const leo = await screen.findByRole('article', { name: 'Léo' });
    expect(within(leo).getByText('6 séances sur 10')).toBeInTheDocument();
    expect(within(leo).getByText('5 ★')).toBeInTheDocument();
    expect(within(leo).getByText('Ses séances de la semaine')).toBeInTheDocument();
    expect(within(leo).getByRole('link', { name: /M01 · Calculs de base/ })).toHaveAttribute(
      'href',
      '/famille/eleve/1/chapitre/M01',
    );
    expect(within(leo).queryByText('Où ça bloque')).not.toBeInTheDocument();
    expect(within(leo).queryByText(/sur la cible/)).not.toBeInTheDocument();
    expect(within(leo).queryByText('Dernières séances')).not.toBeInTheDocument();
    expect(within(leo).queryByText(/amis sur Nitroz/)).not.toBeInTheDocument();
  });

  it('dit quand le suivi n’a pas pu être chargé', async () => {
    server.use(http.get('/api/family', () => problem(500, 'about:blank')));
    renderPage();

    expect(await screen.findByRole('alert')).toHaveTextContent('n’a pas pu être chargé');
  });
});
