import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { delay, http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { aToday, problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import type { StudySession, Summary } from '../types';
import { SummaryPage } from './summary-page';

const aSummary = (overrides: Partial<Summary> = {}): Summary => ({
  setAside: null,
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

// la séance en plus que l'accueil proposerait (US-69)
const anExtra = () => aToday().sessions[1]!;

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

const resisting = (setAside: Summary['setAside']) =>
  finished(aSummary({ setAside, passed: false, star: null, score: 40, attempts: 3 }), 0);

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

  it('après la 2e séance du jour, ramène à l’accueil sans rien ajouter', async () => {
    renderSummary(finished(aSummary({ sessionsToday: 2 })));

    expect(await screen.findByRole('link', { name: 'Retour à l’accueil' })).toBeInTheDocument();
    // le choix de continuer ou de s'arrêter se pose à l'accueil, pas ici
    expect(screen.queryByText(/tu peux t’arrêter là/)).not.toBeInTheDocument();
  });

  it('annonce la suite quand il reste quelque chose à faire', async () => {
    server.use(http.get('/api/today', () => HttpResponse.json(aToday({ extra: anExtra() }))));
    renderSummary(finished(aSummary({ sessionsToday: 2 })));

    expect(await screen.findByRole('link', { name: 'Voir la suite' })).toHaveAttribute(
      'href',
      '/aujourdhui',
    );
  });

  it('n’affiche son bouton qu’une fois la suite connue', async () => {
    server.use(
      http.get('/api/today', async () => {
        await delay(50);
        return HttpResponse.json(aToday({ extra: anExtra() }));
      }),
    );
    renderSummary(finished(aSummary({ sessionsToday: 2 })));

    const seen = new Set<string>();
    const watch = new MutationObserver(() => {
      for (const link of screen.queryAllByRole('link')) seen.add(link.textContent ?? '');
    });
    watch.observe(document.body, { childList: true, subtree: true, characterData: true });

    await screen.findByRole('link', { name: 'Voir la suite' });
    watch.disconnect();

    // le bouton n'annonce jamais l'accueil avant de se raviser
    expect([...seen]).toEqual(['Voir la suite']);
  });

  it('mène d’abord à la séance du jour qui reste', async () => {
    server.use(http.get('/api/today', () => HttpResponse.json(aToday({ extra: anExtra() }))));
    renderSummary(finished(aSummary({ sessionsToday: 1 })));

    expect(
      await screen.findByRole('link', { name: 'Voir ma deuxième séance' }),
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

  describe('un chapitre qui résiste (US-62)', () => {
    it('propose le choix, « Je le reprends demain » en action principale', async () => {
      renderSummary(resisting('offer'));

      expect(await screen.findByText('Ce chapitre résiste.')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Je le reprends demain' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'J’y reviens plus tard' })).toBeInTheDocument();
    });

    it('ne montre pas la mascotte : l’élève vient de rater', async () => {
      renderSummary(resisting('offer'));

      await screen.findByText('Ce chapitre résiste.');
      expect(document.querySelector('[data-mascot]')).toBeNull();
    });

    it('remplace le « ça revient demain » par le choix', async () => {
      renderSummary(resisting('offer'));

      await screen.findByText('Ce chapitre résiste.');
      expect(screen.queryByText(/Prochaine étape pour ce chapitre/)).toBeNull();
      expect(screen.queryByText(/La feuille reviendra bientôt/)).toBeNull();
    });

    it('ne rappelle ni la note ni le nombre d’essais', async () => {
      renderSummary(resisting('offer'));

      await screen.findByText('Ce chapitre résiste.');
      expect(screen.queryByText(/40 %/)).toBeNull();
      expect(screen.queryByText(/3 essais/)).toBeNull();
    });

    it('« plus tard » enregistre le choix et le dit', async () => {
      const session = resisting('offer');
      server.use(http.get(LAST_FINISHED, () => HttpResponse.json(session)));
      server.use(
        http.post('/api/study-sessions/:id/set-aside', () =>
          HttpResponse.json({ ...session, summary: { ...session.summary!, setAside: 'done' } }),
        ),
      );
      renderAt();

      await userEvent.click(await screen.findByRole('button', { name: 'J’y reviens plus tard' }));

      expect(
        await screen.findByText('D’accord. On le remettra dans tes séances plus tard.'),
      ).toBeInTheDocument();
    });

    it('signale un choix qui n’a pas pu être enregistré', async () => {
      const session = resisting('offer');
      server.use(http.get(LAST_FINISHED, () => HttpResponse.json(session)));
      server.use(
        http.post('/api/study-sessions/:id/set-aside', () =>
          problem(409, '/problems/set-aside-not-allowed'),
        ),
      );
      renderAt();

      await userEvent.click(await screen.findByRole('button', { name: 'J’y reviens plus tard' }));

      expect(await screen.findByRole('alert')).toHaveTextContent(/n’a pas pu être enregistré/);
    });

    it('annonce la mise de côté que le site a prise, sans rien demander', async () => {
      renderSummary(resisting('forced'));

      expect(
        await screen.findByText('On met ce chapitre de côté, on le reprendra plus tard.'),
      ).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'J’y reviens plus tard' })).toBeNull();
    });

    it('ne propose rien sur une séance réussie', async () => {
      renderSummary(finished(aSummary()));

      await screen.findByText(/Première étoile/);
      expect(screen.queryByText('Ce chapitre résiste.')).toBeNull();
    });
  });

  it('signale une erreur serveur', async () => {
    server.use(http.get(LAST_FINISHED, () => problem(500, 'about:blank')));
    renderAt();

    expect(await screen.findByRole('alert')).toHaveTextContent(/n’a pas pu être chargé/);
  });
});
