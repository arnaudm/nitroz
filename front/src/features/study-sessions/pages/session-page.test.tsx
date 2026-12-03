import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import type { StudySession } from '@/features/study-sessions/types';
import { problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import { SessionPage } from './session-page';

const aSession = (overrides: Partial<StudySession> = {}): StudySession => ({
  id: 7,
  kind: 'new',
  step: 'lesson',
  chapter: {
    code: 'M01',
    title: 'Calculs de base : priorités, relatifs, fractions',
    subject: 'maths',
    subjectName: 'Mathématiques',
  },
  stars: 0,
  lessonHtml:
    '<h2>1. Les priorités opératoires</h2><div class="box methode"><div class="box-title">Dans quel ordre calculer ?</div><p>Les parenthèses d’abord.</p></div>',
  reminderHtml: null,
  worksheet: null,
  result: null,
  summary: null,
  ...overrides,
});

const current = (session: StudySession) =>
  http.get('/api/study-sessions/current', () => HttpResponse.json(session));

const renderAt = (view: string, code = 'M01') =>
  renderWithProviders(<SessionPage />, {
    path: '/chapitre/:code/seance/:etape',
    route: `/chapitre/${code}/seance/${view}`,
  });

const location = () => screen.getByTestId('location').textContent;

const aChapter = () => ({
  code: 'M23',
  title: 'Programmes de calcul',
  subject: 'maths',
  subjectName: 'Mathématiques',
  mastered: false,
});

const aWorksheet = (attempt = 1) => ({
  number: 1,
  attempt,
  html: '<p>a) 5 + 3 = <span data-q="M01-f1-ex1-a"></span></p>',
  questions: [
    {
      ref: 'M01-f1-ex1-a',
      kind: 'text' as const,
      required: true,
      label: 'a) 5 + 3 =',
      math: false,
    },
  ],
  answers: {},
  locked: [],
  calculator: null,
});

const aResult = (): NonNullable<StudySession['result']> => ({
  score: 50,
  passed: false,
  attempt: 1,
  improved: null,
  marks: { 'M01-f1-ex1-a': false },
  hints: {},
  exerciseHints: {},
  feedback: {},
  redoCount: 1,
  editable: ['M01-f1-ex1-a'],
  pending: false,
  canRetry: true,
  aiUngraded: 0,
});

describe('SessionPage', () => {
  it('montre la fiche de cours sur papier, à la première étape', async () => {
    server.use(current(aSession()));

    renderAt('cours');

    expect(
      await screen.findByRole('heading', { name: '1. Les priorités opératoires' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Dans quel ordre calculer ?')).toBeInTheDocument();
    expect(screen.getByText('Fiche de cours', { selector: '.meta' })).toBeInTheDocument();
    expect(screen.getByRole('listitem', { current: 'step' })).toHaveTextContent('Fiche de cours');
    expect(screen.queryByText(/chrono/i)).not.toBeInTheDocument();
  });

  it('donne le plan de la fiche', async () => {
    server.use(current(aSession()));

    renderAt('cours');

    const plan = await screen.findByRole('navigation', { name: 'Plan de la fiche' });
    expect(plan).toHaveTextContent('1. Les priorités opératoires');
  });

  it('passe à la feuille quand la fiche est lue, et l’URL suit', async () => {
    let read = false;
    const atWorksheet = aSession({ step: 'worksheet', worksheet: aWorksheet() });
    server.use(
      http.get('/api/study-sessions/current', () =>
        HttpResponse.json(read ? atWorksheet : aSession()),
      ),
      http.post('/api/study-sessions/7/lesson-read', () => {
        read = true;
        return HttpResponse.json(atWorksheet);
      }),
    );
    renderAt('cours');

    await userEvent.click(await screen.findByRole('button', { name: 'J’ai lu, à la feuille' }));

    expect(read).toBe(true);
    expect(await screen.findByRole('listitem', { current: 'step' })).toHaveTextContent('Exercices');
    await expect.poll(location).toBe('/chapitre/M01/seance/feuille-1');
    expect(document.title).toBe('Feuille 1 · M01 · Nitroz');
    // la fiche déjà lue se rouvre depuis les étapes
    expect(screen.getByRole('link', { name: /Fiche de cours/ })).toHaveAttribute(
      'href',
      '/chapitre/M01/seance/cours',
    );
  });

  it('au rappel, montre les encadrés « À retenir » et la fiche entière à déplier', async () => {
    server.use(
      current(
        aSession({
          kind: 'retry',
          step: 'reminder',
          reminderHtml:
            '<div class="box retenir"><div class="box-title">À retenir</div><p>D’abord les parenthèses.</p></div>',
        }),
      ),
    );

    renderAt('rappel');

    expect(await screen.findByText('D’abord les parenthèses.')).toBeInTheDocument();
    expect(screen.getByText('Rappel : à retenir', { selector: '.meta' })).toBeInTheDocument();
    expect(screen.getByText('Revoir toute la fiche')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'C’est bon, à la feuille' })).toBeInTheDocument();
  });

  it('sans séance en cours, le dit et propose de travailler ce chapitre', async () => {
    let started = false;
    server.use(
      http.get('/api/study-sessions/current', () => problem(404, '/problems/no-ongoing-session')),
      http.get('/api/chapters/M23', () => HttpResponse.json(aChapter())),
      http.post('/api/study-sessions', () => {
        started = true;
        return HttpResponse.json(
          aSession({ id: 9, chapter: { ...aSession().chapter, code: 'M23' } }),
        );
      }),
    );

    renderAt('cours', 'M23');

    expect(
      await screen.findByRole('heading', { name: 'Pas de séance sur ce chapitre' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Tu n’as pas de séance en cours.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Retour à aujourd’hui' })).toHaveAttribute(
      'href',
      '/aujourdhui',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Travailler ce chapitre' }));
    expect(started).toBe(true);
    await expect.poll(location).toBe('/chapitre/M23/seance/cours');
    expect(screen.queryByText(/a été arrêtée/)).not.toBeInTheDocument();
  });

  it('un chapitre hors du parcours n’existe pas', async () => {
    server.use(
      http.get('/api/study-sessions/current', () => problem(404, '/problems/no-ongoing-session')),
      http.get('/api/chapters/Z99', () => problem(404, '/problems/chapter-not-found')),
    );

    renderAt('cours', 'Z99');

    expect(
      await screen.findByRole('heading', { name: 'Cette page n’existe pas' }),
    ).toBeInTheDocument();
  });

  it('sur un autre chapitre, dit où est la séance en cours, sans rediriger', async () => {
    server.use(
      current(aSession({ step: 'worksheet', worksheet: aWorksheet() })),
      http.get('/api/chapters/M23', () => HttpResponse.json(aChapter())),
    );

    renderAt('cours', 'M23');

    expect(
      await screen.findByRole('heading', { name: 'Pas de séance sur ce chapitre' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/porte sur M01 · Calculs de base/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Continuer la feuille 1' })).toHaveAttribute(
      'href',
      '/chapitre/M01/seance/feuille-1',
    );
    expect(screen.getByRole('button', { name: 'Travailler M23 à la place' })).toBeInTheDocument();
    expect(location()).toBe('/chapitre/M23/seance/cours');
  });

  it('une étape pas encore ouverte ramène à l’étape en cours', async () => {
    server.use(current(aSession()));

    renderAt('corrige-1');

    await expect.poll(location).toBe('/chapitre/M01/seance/cours');
    expect(
      await screen.findByRole('button', { name: 'J’ai lu, à la feuille' }),
    ).toBeInTheDocument();
  });

  it('rouvre la fiche pendant la feuille, avec le retour à la feuille', async () => {
    server.use(current(aSession({ step: 'worksheet', worksheet: aWorksheet() })));

    renderAt('cours');

    expect(await screen.findByRole('link', { name: 'Retour à ma feuille' })).toHaveAttribute(
      'href',
      '/chapitre/M01/seance/feuille-1',
    );
    // l'étape en cours, dans le fil, ramène aussi à la feuille
    expect(screen.getByRole('link', { name: 'Exercices' })).toHaveAttribute(
      'href',
      '/chapitre/M01/seance/feuille-1',
    );
    expect(screen.queryByRole('button', { name: 'J’ai lu, à la feuille' })).not.toBeInTheDocument();
  });

  it('propose de relire la fiche sur un résultat à revoir, même en séance de feuille 2', async () => {
    server.use(
      current(
        aSession({
          kind: 'worksheet2',
          step: 'result',
          worksheet: { ...aWorksheet(), number: 2 },
          result: {
            score: 50,
            passed: false,
            attempt: 1,
            improved: null,
            marks: { 'M01-f1-ex1-a': false },
            hints: {},
            exerciseHints: {},
            feedback: {},
            redoCount: 1,
            editable: ['M01-f1-ex1-a'],
            pending: false,
            canRetry: true,
            aiUngraded: 0,
          },
        }),
      ),
    );

    renderAt('resultat-2');

    expect(await screen.findByRole('link', { name: 'Relire la fiche' })).toHaveAttribute(
      'href',
      '/chapitre/M01/seance/cours',
    );
  });

  it('le résultat porte le numéro de sa feuille : l’autre numéro y ramène', async () => {
    server.use(current(aSession({ step: 'result', worksheet: aWorksheet(), result: aResult() })));

    renderAt('resultat-2');

    await expect.poll(location).toBe('/chapitre/M01/seance/resultat-1');
    expect(await screen.findByText('Essai 1 sur 3')).toBeInTheDocument();
  });

  it('l’ancienne adresse du résultat mène au résultat de la feuille, rouvert depuis le corrigé', async () => {
    server.use(
      current(
        aSession({
          kind: 'worksheet2',
          step: 'answer_key',
          worksheet: { ...aWorksheet(), number: 2 },
          result: aResult(),
        }),
      ),
    );

    renderAt('resultat');

    await expect.poll(location).toBe('/chapitre/M01/seance/resultat-2');
    expect(await screen.findByRole('link', { name: 'Retour au corrigé' })).toHaveAttribute(
      'href',
      '/chapitre/M01/seance/corrige-2',
    );
  });

  it('l’ancienne adresse du corrigé mène au corrigé de la feuille', async () => {
    server.use(
      current(
        aSession({
          kind: 'worksheet2',
          step: 'answer_key',
          worksheet: { ...aWorksheet(), number: 2 },
          result: aResult(),
        }),
      ),
    );

    renderAt('corrige');

    await expect.poll(location).toBe('/chapitre/M01/seance/corrige-2');
    expect(document.title).toBe('Corrigé 2 · M01 · Nitroz');
  });

  it('au corrigé, rouvre la fiche même sans question à revoir, et la feuille au résultat', async () => {
    server.use(
      current(
        aSession({
          step: 'answer_key',
          worksheet: aWorksheet(),
          result: { ...aResult(), score: 100, passed: true, redoCount: 0 },
        }),
      ),
    );

    renderAt('resultat-1');

    expect(await screen.findByRole('link', { name: /Fiche de cours/ })).toHaveAttribute(
      'href',
      '/chapitre/M01/seance/cours',
    );
    // relue depuis le corrigé, la feuille ne se modifie plus et se télécharge
    expect(screen.getByRole('textbox', { name: 'a) 5 + 3 =' })).toHaveAttribute('readonly');
    expect(screen.getByRole('button', { name: 'Télécharger en PDF' })).toBeInTheDocument();
  });

  it('dit qu’une séance a été arrêtée pour une autre, sur un autre chapitre', async () => {
    let stopped = false;
    server.use(
      http.get('/api/study-sessions/current', () =>
        HttpResponse.json(
          stopped
            ? aSession({ id: 8, chapter: { ...aSession().chapter, code: 'M23' } })
            : aSession({ step: 'worksheet', worksheet: aWorksheet() }),
        ),
      ),
      http.get('/api/chapters/M01', () =>
        HttpResponse.json({ ...aChapter(), code: 'M01', title: 'Calculs de base' }),
      ),
    );
    renderAt('cours');
    const back = await screen.findByRole('link', { name: 'Retour à ma feuille' });

    stopped = true;
    await userEvent.click(back);

    expect(
      await screen.findByText('Cette séance a été arrêtée : tu en as lancé une autre, sur M23.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Aller à ma séance' })).toHaveAttribute(
      'href',
      '/chapitre/M23/seance/cours',
    );
  });

  it('dit qu’une séance a été arrêtée ailleurs, et mène à la séance en cours', async () => {
    let stopped = false;
    server.use(
      http.get('/api/study-sessions/current', () =>
        HttpResponse.json(
          stopped ? aSession({ id: 8 }) : aSession({ step: 'worksheet', worksheet: aWorksheet() }),
        ),
      ),
    );
    renderAt('cours');
    const back = await screen.findByRole('link', { name: 'Retour à ma feuille' });

    stopped = true;
    await userEvent.click(back);

    expect(
      await screen.findByText('Cette séance a été arrêtée : tu en as lancé une autre.'),
    ).toBeInTheDocument();
    await expect.poll(location).toBe('/chapitre/M01/seance/cours');
  });

  it('signale une erreur serveur', async () => {
    server.use(http.get('/api/study-sessions/current', () => problem(500, 'about:blank')));

    renderAt('cours');

    expect(await screen.findByRole('alert')).toHaveTextContent(/n’a pas pu être chargée/);
  });

  it('dit quand la lecture n’a pas pu être notée', async () => {
    server.use(
      current(aSession()),
      http.post('/api/study-sessions/7/lesson-read', () => problem(500, 'about:blank')),
    );
    renderAt('cours');

    await userEvent.click(await screen.findByRole('button', { name: 'J’ai lu, à la feuille' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/n’a pas marché/);
  });
});
