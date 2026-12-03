import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import type { StudySession, Summary } from '../types';
import { SummaryPage } from './summary-page';

const aSummary = (overrides: Partial<Summary> = {}): Summary => ({
  passed: true,
  graded: true,
  score: 85,
  attempts: 1,
  star: 1,
  next: { kind: 'worksheet2', inDays: 2 },
  week: { done: 1, planned: 10 },
  streakDays: 1,
  sessionsToday: 1,
  rewards: [],
  ...overrides,
});

const finished = (summary: Summary | null, stars = 1): StudySession => ({
  id: 7,
  kind: 'new',
  step: 'summary',
  chapter: {
    code: 'M01',
    title: 'Calculs de base',
    subject: 'maths',
    subjectName: 'Mathématiques',
  },
  stars,
  lessonHtml: null,
  reminderHtml: null,
  worksheet: null,
  result: null,
  summary,
});

const LAST_FINISHED = '/api/study-sessions/last-finished';

const renderAt = () =>
  renderWithProviders(<SummaryPage />, {
    path: '/chapitre/:code/seance/bilan',
    route: '/chapitre/M01/seance/bilan',
  });

const renderSummary = (session: StudySession) => {
  server.use(http.get(LAST_FINISHED, () => HttpResponse.json(session)));
  return renderAt();
};

describe('SummaryPage', () => {
  it('annonce l’étoile, la semaine, la série et la prochaine étape', async () => {
    renderSummary(finished(aSummary()));

    expect(
      await screen.findByRole('heading', { name: 'Feuille réussie : 1re étoile' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/85 % du premier coup\. Première étoile/)).toBeInTheDocument();
    expect(document.querySelectorAll('[data-mascot="etoile"]')).toHaveLength(1);
    expect(screen.getByText('1 séance sur 10')).toBeInTheDocument();
    expect(screen.getByText('1 jour')).toBeInTheDocument();
    expect(screen.getByText('feuille 2')).toBeInTheDocument();
    expect(screen.getByText(/dans 2 jours/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Voir ma deuxième séance' })).toHaveAttribute(
      'href',
      '/aujourdhui',
    );
  });

  it('compte la séance même sans réussite : l’étoile attend', async () => {
    renderSummary(
      finished(
        aSummary({
          passed: false,
          score: 60,
          attempts: 3,
          star: null,
          next: { kind: 'retry', inDays: 1 },
        }),
        0,
      ),
    );

    expect(await screen.findByRole('heading', { name: 'Séance terminée' })).toBeInTheDocument();
    expect(screen.getByText(/60 % en 3 essais\. La feuille reviendra bientôt/)).toBeInTheDocument();
    expect(screen.getByText(/demain/)).toBeInTheDocument();
  });

  it('annonce en or la récompense des parents atteinte', async () => {
    renderSummary(finished(aSummary({ rewards: ['Choisir le film du soir'] })));

    expect(
      await screen.findByText('Récompense de tes parents : Choisir le film du soir.'),
    ).toBeInTheDocument();
    expect(screen.getByText(/Ils sont prévenus/)).toBeInTheDocument();
  });

  it('n’affiche rien sans récompense atteinte', async () => {
    renderSummary(finished(aSummary()));

    await screen.findByText(/Ta série/);
    expect(screen.queryByText(/Récompense de tes parents/)).not.toBeInTheDocument();
  });

  it('après la 2e séance du jour, propose de s’arrêter là', async () => {
    renderSummary(finished(aSummary({ sessionsToday: 2 })));

    expect(await screen.findByRole('link', { name: 'Retour à l’accueil' })).toBeInTheDocument();
    expect(screen.getByText(/tu peux t’arrêter là/)).toBeInTheDocument();
  });

  it('après une 3e séance, dit le nombre plutôt que « deux »', async () => {
    renderSummary(finished(aSummary({ sessionsToday: 3 })));

    expect(
      await screen.findByText('3 séances aujourd’hui, plus que prévu : tu peux t’arrêter là.'),
    ).toBeInTheDocument();
  });

  it('salue un chapitre maîtrisé', async () => {
    renderSummary(finished(aSummary({ star: 3, next: null }), 3));

    expect(await screen.findByText('Les trois étoiles sont gagnées.')).toBeInTheDocument();
    expect(document.querySelector('[data-mascot]')).toHaveAttribute('data-mascot', 'emerveille');
  });

  it('dit « feuille faite » pour une feuille non notée', async () => {
    renderSummary(finished(aSummary({ graded: false, score: null })));

    expect(await screen.findByText(/Feuille faite\./)).toBeInTheDocument();
  });

  it('sans séance terminée sur le chapitre, mène à la séance', async () => {
    server.use(http.get(LAST_FINISHED, () => problem(404, '/problems/study-session-not-found')));
    renderAt();

    await expect
      .poll(() => screen.getByTestId('location').textContent)
      .toBe('/chapitre/M01/seance/cours');
  });

  it('signale une erreur serveur', async () => {
    server.use(http.get(LAST_FINISHED, () => problem(500, 'about:blank')));
    renderAt();

    expect(await screen.findByRole('alert')).toHaveTextContent(/n’a pas pu être chargé/);
  });
});
