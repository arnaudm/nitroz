import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { aStudySession, problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import type { Chapter } from '../types';
import { ChapterPage } from './chapter-page';

const aChapter = (overrides: Partial<Chapter> = {}): Chapter => ({
  code: 'M01',
  title: 'Calculs de base',
  subject: 'maths',
  subjectName: 'Mathématiques',
  today: '2026-11-27',
  stars: 1,
  starsWon: [{ star: 1, worksheet: 1, date: '2026-11-25', score: 85 }, null, null],
  next: { kind: 'worksheet2', dueOn: '2026-11-29' },
  setAside: false,
  started: true,
  mastered: false,
  ongoing: false,
  history: [
    { date: '2026-11-25', kind: 'retry', worksheet: 1, attempts: 2, score: 85, passed: true },
    { date: '2026-11-24', kind: 'new', worksheet: 1, attempts: 3, score: 60, passed: false },
  ],
  pdfs: [
    { label: 'Fiche de cours', url: '/api/tracks/3eme-2026-2027/chapters/M01/pdf/1-cours.pdf' },
  ],
  ...overrides,
});

const renderChapter = (chapter: Chapter) => {
  server.use(http.get('/api/chapters/M01', () => HttpResponse.json(chapter)));
  return renderWithProviders(<ChapterPage />, { path: '/chapitre/:code', route: '/chapitre/M01' });
};

describe('ChapterPage', () => {
  it('montre les étoiles gagnées, la prochaine étape, les essais et les PDF', async () => {
    renderChapter(aChapter());

    expect(
      await screen.findByText(
        'Prochaine étape : feuille 2, dans 2 jours. Elle marche mieux en attendant.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByText('85 %, 25 nov.')).toBeInTheDocument();
    expect(screen.getByText('prévue dans 2 jours')).toBeInTheDocument();
    expect(screen.getByText('On refait la feuille 1')).toBeInTheDocument();
    expect(screen.getByText('24 nov., 3 essais')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'PDF : Fiche de cours' })).toHaveAttribute(
      'href',
      '/api/tracks/3eme-2026-2027/chapters/M01/pdf/1-cours.pdf',
    );
    expect(screen.getByRole('link', { name: 'Relire le cours' })).toHaveAttribute(
      'href',
      '/chapitre/M01/cours',
    );
  });

  it('lance la séance qui correspond à l’étape du chapitre', async () => {
    let body: unknown;
    server.use(
      http.post('/api/study-sessions', async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(aStudySession(), { status: 201 });
      }),
    );
    renderChapter(aChapter({ next: { kind: 'worksheet2', dueOn: '2026-11-27' } }));

    await userEvent.click(await screen.findByRole('button', { name: 'Travailler ce chapitre' }));

    await expect
      .poll(() => screen.getByTestId('location').textContent)
      .toBe('/chapitre/M01/seance/cours');
    expect(body).toEqual({ chapter: 'M01', origin: 'chosen' });
  });

  it('avant la date de l’étape, propose de relire le cours, et la feuille quand même', async () => {
    let body: unknown;
    server.use(
      http.post('/api/study-sessions', async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(aStudySession(), { status: 201 });
      }),
    );
    renderChapter(aChapter());

    expect(await screen.findByRole('link', { name: 'Relire le cours' })).toHaveAttribute(
      'href',
      '/chapitre/M01/cours',
    );
    expect(
      screen.queryByRole('button', { name: 'Travailler ce chapitre' }),
    ).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Faire la feuille 2 maintenant' }));

    await expect
      .poll(() => screen.getByTestId('location').textContent)
      .toBe('/chapitre/M01/seance/cours');
    expect(body).toEqual({ chapter: 'M01', origin: 'chosen' });
  });

  it('propose de reprendre une séance en cours, à son étape', async () => {
    server.use(
      http.get('/api/study-sessions/current', () =>
        HttpResponse.json(aStudySession({ step: 'result' })),
      ),
    );
    renderChapter(aChapter({ ongoing: true }));

    const resume = await screen.findByRole('link', { name: 'Voir mon résultat' });
    expect(resume).toHaveAttribute('href', '/chapitre/M01/seance/resultat-1');
    expect(screen.getByText('Séance en cours : résultat 1.')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Travailler ce chapitre' }),
    ).not.toBeInTheDocument();
  });

  it('nomme la feuille qu’on reprend, et l’étoile en jeu', async () => {
    server.use(
      http.get('/api/study-sessions/current', () =>
        HttpResponse.json(aStudySession({ kind: 'worksheet2', step: 'worksheet', stars: 1 })),
      ),
    );
    const { container } = renderChapter(aChapter({ ongoing: true }));

    const resume = await screen.findByRole('link', { name: 'Continuer la feuille 2' });
    expect(resume).toHaveAttribute('href', '/chapitre/M01/seance/feuille-2');
    expect(
      screen.getByText('Feuille 2 commencée : tes réponses sont gardées.'),
    ).toBeInTheDocument();
    expect(screen.getByText('en cours')).toBeInTheDocument();
    expect(screen.queryByText(/prévue/)).not.toBeInTheDocument();
    expect(container.querySelectorAll('ol li svg')[1]).toHaveClass('stroke-gold');
  });

  it('propose de relire le cours d’un chapitre terminé', async () => {
    renderChapter(aChapter({ mastered: true, next: null, stars: 3 }));

    expect(await screen.findByText('Chapitre terminé.')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Travailler ce chapitre' }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Relire le cours' })).toBeInTheDocument();
  });

  it('montre pleine une étoile gagnée, même sans le détail de sa séance', async () => {
    const { container } = renderChapter(aChapter({ starsWon: [null, null, null], stars: 1 }));

    await screen.findByText('1re étoile : feuille 1');
    const timeline = container.querySelectorAll('ol li svg');
    expect(timeline[0]).toHaveClass('fill-gold');
    expect(timeline[1]).not.toHaveClass('fill-gold');
  });

  it('accueille un chapitre pas encore commencé', async () => {
    renderChapter(
      aChapter({ started: false, stars: 0, starsWon: [null, null, null], next: null, history: [] }),
    );

    expect(await screen.findByText(/Pas encore commencé/)).toBeInTheDocument();
    expect(screen.getByText('Pas encore d’essai.')).toBeInTheDocument();
  });

  it('retourne à mes chapitres pour un chapitre inconnu', async () => {
    server.use(http.get('/api/chapters/M01', () => problem(404, '/problems/chapter-not-found')));
    renderWithProviders(<ChapterPage />, { path: '/chapitre/:code', route: '/chapitre/M01' });

    await expect.poll(() => screen.getByTestId('location').textContent).toBe('/chapitres');
  });
});
