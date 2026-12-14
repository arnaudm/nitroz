import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { aStudySession, aToday, problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import { TodayPage } from './today-page';

describe('TodayPage', () => {
  it('ne propose aucune séance tant que le bilan n’est pas passé', async () => {
    server.use(
      http.get('/api/today', () =>
        HttpResponse.json(
          aToday({
            placement: { code: 'maths', name: 'Mathématiques', position: 0 },
            sessions: [],
          }),
        ),
      ),
    );
    renderWithProviders(<TodayPage />);

    expect(await screen.findByText('Séance 1 · avant de commencer')).toBeInTheDocument();
    // le bilan ne se saute pas, et rien ne dit que tout est acquis
    expect(screen.queryByRole('button', { name: /séance/ })).not.toBeInTheDocument();
    expect(
      screen.queryByText(/Tous les chapitres disponibles sont acquis/),
    ).not.toBeInTheDocument();
  });

  it('place le bilan au rang que le serveur lui donne, annoncé tant que ce n’est pas son tour', async () => {
    server.use(
      http.get('/api/today', () =>
        HttpResponse.json(
          aToday({ placement: { code: 'francais', name: 'Français', position: 1 } }),
        ),
      ),
    );
    renderWithProviders(<TodayPage />);

    // la séance 1 reste celle du chapitre, le bilan tient le rang 2 et attend son tour
    expect(await screen.findByText('Séance 2 · ensuite')).toBeInTheDocument();
    expect(screen.getByText('Faisons le point · Français')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Lancer la séance' })).toBeInTheDocument();
  });

  it('propose le bilan avant toute séance, tant qu’il n’est pas passé', async () => {
    server.use(
      http.get('/api/today', () =>
        HttpResponse.json(
          aToday({
            placement: { code: 'maths', name: 'Mathématiques', position: 0 },
            sessions: [],
          }),
        ),
      ),
    );
    renderWithProviders(<TodayPage />);

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Salut Léo, on commence par faire le point',
      }),
    ).toBeInTheDocument();
    const [card] = screen.getAllByRole('article');
    expect(within(card).getByText('Séance 1 · avant de commencer')).toBeInTheDocument();
    expect(within(card).getByText('Mathématiques')).toBeInTheDocument();
    expect(within(card).getByRole('link', { name: 'C’est parti' })).toHaveAttribute(
      'href',
      '/le-point',
    );
  });

  it('garde les séances des matières déjà placées quand un bilan attend', async () => {
    server.use(
      http.get('/api/today', () =>
        HttpResponse.json(
          aToday({ placement: { code: 'francais', name: 'Français', position: 1 } }),
        ),
      ),
    );
    renderWithProviders(<TodayPage />);

    // le titre parle des séances, pas du bilan : elle a de quoi travailler
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Salut Léo, voici tes séances' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Lancer la séance' })).toBeInTheDocument();
    // le bilan attend son tour : annoncé, pas encore ouvrable
    expect(screen.queryByRole('link', { name: 'C’est parti' })).not.toBeInTheDocument();
  });

  it('montre la semaine et les deux séances, la première prête à lancer', async () => {
    renderWithProviders(<TodayPage />);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Salut Léo, voici tes séances' }),
    ).toBeInTheDocument();
    // un seul renard, qui présente la journée
    const mascots = document.querySelectorAll('[data-mascot]');
    expect([...mascots].map((m) => m.getAttribute('data-mascot'))).toEqual(['presente']);
    expect(screen.getByText('Mardi 24 novembre')).toBeInTheDocument();
    expect(screen.getByText('0 séance sur 10')).toBeInTheDocument();

    const current = screen.getByRole('article');
    expect(within(current).getByText('Séance 1')).toBeInTheDocument();
    expect(within(current).getByText('Mathématiques, nouveau chapitre')).toBeInTheDocument();
    expect(
      within(current).getByText(
        'Au programme : Les priorités opératoires · Les nombres relatifs · Les fractions',
      ),
    ).toBeInTheDocument();
    expect(within(current).getByText('Lire la fiche de cours')).toBeInTheDocument();
    expect(
      within(current).getByText('Exercice 1 · Échauffement : les priorités'),
    ).toBeInTheDocument();
    expect(within(current).getByText('Environ 25 min, à ton rythme.')).toBeInTheDocument();

    // une seule action principale
    expect(screen.getAllByRole('button', { name: /séance/ })).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Lancer la séance' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Plutôt une autre matière ?' })).toHaveAttribute(
      'href',
      '/aujourdhui/matieres',
    );
    expect(screen.getByText('Séance 2 · ensuite')).toBeInTheDocument();
    expect(
      screen.getByText('Ta série commence avec ta première séance terminée.'),
    ).toBeInTheDocument();
  });

  it('marque une séance faite et passe à la suivante', async () => {
    const base = aToday();
    server.use(
      http.get('/api/today', () =>
        HttpResponse.json(
          aToday({
            week: { done: 1, planned: 10 },
            sessions: [
              { ...base.sessions[0], status: 'done', stars: 1, score: 85, passed: true },
              base.sessions[1],
            ],
            streak: { ...base.streak, days: 1 },
          }),
        ),
      ),
    );

    renderWithProviders(<TodayPage />);

    expect(await screen.findByText('Bien joué, Léo. Encore une séance')).toBeInTheDocument();
    expect(screen.getByText('Séance 1 · faite')).toBeInTheDocument();
    // la séance faite mène à son chapitre, pour revoir où on en est
    expect(screen.getByRole('link', { name: /^M01 · / })).toHaveAttribute('href', '/chapitre/M01');
    expect(screen.getByText('85 %. Feuille réussie.')).toBeInTheDocument();
    expect(within(screen.getByRole('article')).getByText('Séance 2')).toBeInTheDocument();
    expect(screen.getByText('1 séance sur 10')).toBeInTheDocument();
  });

  it('compte les séances quand l’élève en fait plus que deux', async () => {
    const base = aToday();
    const done = { ...base.sessions[0], status: 'done' as const };
    server.use(
      http.get('/api/today', () => HttpResponse.json(aToday({ sessions: [done, done, done] }))),
    );

    renderWithProviders(<TodayPage />);

    expect(
      await screen.findByText('Bravo, Léo : 3 séances aujourd’hui, plus que prévu'),
    ).toBeInTheDocument();
  });

  it('propose une séance en plus sous le message d’arrêt, une fois le jour fait', async () => {
    const base = aToday();
    const done = { ...base.sessions[0], status: 'done' as const };
    server.use(
      http.get('/api/today', () =>
        HttpResponse.json(aToday({ sessions: [done, done], extra: base.sessions[1] })),
      ),
    );

    renderWithProviders(<TodayPage />);

    const stop = await screen.findByText('Tu peux t’arrêter là pour aujourd’hui.');
    const card = screen.getByRole('article');
    expect(within(card).getByText('Encore une ?')).toBeInTheDocument();
    expect(within(card).getByText(/Environ 25 min, si tu en as envie/)).toBeInTheDocument();
    // le message d'arrêt vient avant la proposition
    expect(stop.compareDocumentPosition(card)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('ne propose rien de plus quand il n’y a plus de chapitre à travailler', async () => {
    const base = aToday();
    const done = { ...base.sessions[0], status: 'done' as const };
    server.use(http.get('/api/today', () => HttpResponse.json(aToday({ sessions: [done, done] }))));

    renderWithProviders(<TodayPage />);

    expect(await screen.findByText('Tu peux t’arrêter là pour aujourd’hui.')).toBeInTheDocument();
    expect(screen.queryByText('Encore une ?')).not.toBeInTheDocument();
  });

  it('lance la séance en plus', async () => {
    const base = aToday();
    const done = { ...base.sessions[0], status: 'done' as const };
    let body: unknown;
    server.use(
      http.get('/api/today', () =>
        HttpResponse.json(aToday({ sessions: [done, done], extra: base.sessions[1] })),
      ),
      http.post('/api/study-sessions', async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(aStudySession({ chapter: base.sessions[1].chapter }), {
          status: 201,
        });
      }),
    );

    renderWithProviders(<TodayPage />);

    await userEvent.click(await screen.findByRole('button', { name: 'Lancer cette séance' }));

    expect(body).toEqual({ chapter: 'M02', origin: 'suggested' });
  });

  it('propose de reprendre une séance en cours, là où elle en était', async () => {
    const base = aToday();
    server.use(
      http.get('/api/today', () =>
        HttpResponse.json(
          aToday({
            sessions: [
              {
                ...base.sessions[0],
                status: 'ongoing',
                step: 'worksheet',
                exercises: [
                  { label: 'Exercice 1', title: 'Échauffement : les priorités', done: true },
                  {
                    label: 'Exercice 2',
                    title: 'Additionner et soustraire des relatifs',
                    done: false,
                  },
                ],
              },
              base.sessions[1],
            ],
          }),
        ),
      ),
    );

    renderWithProviders(<TodayPage />);

    expect(await screen.findByRole('button', { name: 'Reprendre la séance' })).toBeInTheDocument();
    // la fiche et l'exercice 1 sont cochés, on reprend à l'exercice 2
    const steps = within(screen.getByRole('article')).getAllByRole('listitem');
    expect(steps).toHaveLength(4);
    expect(steps[0]).toHaveTextContent('Lire la fiche de cours (fait)');
    expect(steps[1]).toHaveTextContent('Exercice 1 · Échauffement : les priorités (fait)');
    expect(steps[2]).not.toHaveTextContent('(fait)');
    expect(steps[3]).toHaveTextContent('Ton résultat et le corrigé');
    expect(steps[2]).toHaveAttribute('aria-current', 'step');
    expect(screen.getByText(/tout ce que tu as fait est gardé/)).toBeInTheDocument();
  });

  it('montre la récompense des parents et les séances qui restent', async () => {
    server.use(
      http.get('/api/today', () =>
        HttpResponse.json(
          aToday({ reward: { label: 'Choisir le film du soir', sessionsLeft: 7 } }),
        ),
      ),
    );

    renderWithProviders(<TodayPage />);

    expect(await screen.findByText('Choisir le film du soir')).toBeInTheDocument();
    expect(screen.getByText('Une récompense de tes parents, dans 7 séances.')).toBeInTheDocument();
  });

  it('lance la séance proposée et ouvre son tunnel', async () => {
    let body: unknown;
    server.use(
      http.post('/api/study-sessions', async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(aStudySession(), { status: 201 });
      }),
    );
    renderWithProviders(<TodayPage />);

    await userEvent.click(await screen.findByRole('button', { name: 'Lancer la séance' }));

    await expect
      .poll(() => screen.getByTestId('location').textContent)
      .toBe('/chapitre/M01/seance/cours');
    expect(body).toEqual({ chapter: 'M01', origin: 'suggested' });
  });

  it('dit quand la séance n’a pas pu être lancée', async () => {
    server.use(http.post('/api/study-sessions', () => problem(500, 'about:blank')));
    renderWithProviders(<TodayPage />);

    await userEvent.click(await screen.findByRole('button', { name: 'Lancer la séance' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/n’a pas pu être lancée/);
  });

  it('demande de confirmer quand une autre séance est en cours, puis l’arrête', async () => {
    const bodies: unknown[] = [];
    server.use(
      http.post('/api/study-sessions', async ({ request }) => {
        const body = (await request.json()) as { replace?: boolean };
        bodies.push(body);
        return body.replace
          ? HttpResponse.json(aStudySession(), { status: 201 })
          : problem(409, '/problems/other-session-ongoing');
      }),
    );
    renderWithProviders(<TodayPage />);

    await userEvent.click(await screen.findByRole('button', { name: 'Lancer la séance' }));

    expect(
      await screen.findByRole('dialog', { name: 'Une autre séance est en cours' }),
    ).toBeVisible();
    expect(
      screen.getByText(/l’autre s’arrête : rien n’est perdu, le chapitre reviendra/),
    ).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Lancer celle-ci' }));

    await expect
      .poll(() => screen.getByTestId('location').textContent)
      .toBe('/chapitre/M01/seance/cours');
    expect(bodies).toEqual([
      { chapter: 'M01', origin: 'suggested' },
      { chapter: 'M01', origin: 'suggested', replace: true },
    ]);
  });

  it('garde l’autre séance si l’élève renonce', async () => {
    server.use(
      http.post('/api/study-sessions', () => problem(409, '/problems/other-session-ongoing')),
    );
    renderWithProviders(<TodayPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Lancer la séance' }));

    await userEvent.click(await screen.findByRole('button', { name: 'Garder l’autre' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByTestId('location')).toHaveTextContent('/');
  });

  it('dit la série, et qu’un jour manqué hier ne l’a pas cassée', async () => {
    const today = aToday();
    server.use(
      http.get('/api/today', () =>
        HttpResponse.json(
          aToday({ streak: { ...today.streak, days: 4, missesLeft: 1, savedYesterday: true } }),
        ),
      ),
    );

    renderWithProviders(<TodayPage />);

    const card = (await screen.findByRole('heading', { name: 'Ta série' })).closest('section')!;
    expect(within(card).getByText('4')).toBeInTheDocument();
    expect(within(card).getByText(/jours de révision/)).toBeInTheDocument();
    expect(
      screen.getByText('Tu peux encore manquer un jour cette semaine sans la casser.'),
    ).toBeInTheDocument();
    expect(screen.getByText('Pas de séance hier : ta série continue.')).toBeInTheDocument();
  });

  it('signale une erreur serveur', async () => {
    server.use(http.get('/api/today', () => problem(500, 'about:blank')));

    renderWithProviders(<TodayPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent(/n’ont pas pu être chargées/);
  });
});
