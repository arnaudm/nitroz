import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import type { ChapterList } from '../types';
import { ChaptersPage } from './chapters-page';

const list: ChapterList = {
  today: '2026-11-27',
  chapters: [
    {
      code: 'F01',
      title: 'Les classes de mots',
      subject: 'francais',
      subjectName: 'Français',
      stars: 3,
      next: null,
      setAside: false,
      mastered: true,
      ongoing: false,
    },
    {
      code: 'M01',
      title: 'Calculs de base',
      subject: 'maths',
      subjectName: 'Mathématiques',
      stars: 1,
      next: { kind: 'worksheet2', dueOn: '2026-11-29' },
      setAside: false,
      mastered: false,
      ongoing: false,
    },
  ],
};

// un chapitre en cours
const chapter = (code: string, dueOn: string | null, ongoing = false) => ({
  ...list.chapters[1],
  code,
  title: `Chapitre ${code}`,
  next: { kind: 'worksheet2' as const, dueOn },
  ongoing,
});

// un chapitre terminé
const finished = (code: string, subject: string, subjectName: string) => ({
  code,
  title: `Chapitre ${code}`,
  subject,
  subjectName,
  stars: 3,
  next: null,
  mastered: true,
  ongoing: false,
});

describe('ChaptersPage', () => {
  it('liste les chapitres en cours, avec étoiles et prochaine étape', async () => {
    server.use(http.get('/api/chapters', () => HttpResponse.json(list)));

    renderWithProviders(<ChaptersPage />);

    expect(await screen.findByRole('link', { name: /M01.+Calculs de base/ })).toHaveAttribute(
      'href',
      '/chapitre/M01',
    );
    expect(screen.getByText('Feuille 2, dans 2 jours')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Commencer un autre chapitre' })).toBeInTheDocument();
    // le chapitre terminé attend, replié
    expect(screen.queryByRole('link', { name: /F01/ })).not.toBeInTheDocument();
  });

  it('dit qu’un chapitre mis de côté revient, sans date (US-62)', async () => {
    const aside: ChapterList = {
      ...list,
      chapters: [{ ...list.chapters[1], setAside: true }],
    };
    server.use(http.get('/api/chapters', () => HttpResponse.json(aside)));

    renderWithProviders(<ChaptersPage />);

    expect(await screen.findByText('Tu y reviendras plus tard')).toBeInTheDocument();
    expect(screen.queryByText(/Feuille 2, dans/)).not.toBeInTheDocument();
  });

  it('met d’abord la séance en cours, puis ce qui est dû, puis le reste par date', async () => {
    server.use(
      http.get('/api/chapters', () =>
        HttpResponse.json({
          today: '2026-11-27',
          chapters: [
            chapter('M01', '2026-12-02'),
            chapter('M02', '2026-11-25'),
            chapter('M03', '2026-11-30', true),
            chapter('M04', '2026-11-27'),
            chapter('F02', '2026-11-25'),
          ],
        }),
      ),
    );

    renderWithProviders(<ChaptersPage />);

    await screen.findByRole('link', { name: /M01/ });
    expect(
      screen.getAllByRole('link', { name: /Chapitre/ }).map((l) => l.textContent?.slice(0, 3)),
    ).toEqual(['M03', 'F02', 'M02', 'M04', 'M01']);
  });

  it('range à part les chapitres terminés, par matière, repliés à chaque visite', async () => {
    server.use(
      http.get('/api/chapters', () =>
        HttpResponse.json({
          today: '2026-11-27',
          chapters: [
            list.chapters[1],
            finished('F03', 'francais', 'Français'),
            finished('M02', 'maths', 'Mathématiques'),
            finished('F01', 'francais', 'Français'),
          ],
        }),
      ),
    );

    renderWithProviders(<ChaptersPage />);

    const toggle = await screen.findByRole('button', { name: 'Terminés (3)' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(toggle);

    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Mathématiques',
      'Français',
    ]);
    expect(screen.getByRole('link', { name: /F01.+Chapitre F01/ })).toHaveAttribute(
      'href',
      '/chapitre/F01',
    );
    expect(screen.getAllByText('3 étoiles sur 3')).toHaveLength(3);
  });

  it('dit qu’il n’y a pas de chapitre en cours quand tout est terminé', async () => {
    server.use(
      http.get('/api/chapters', () =>
        HttpResponse.json({ today: '2026-11-27', chapters: [list.chapters[0]] }),
      ),
    );

    renderWithProviders(<ChaptersPage />);

    expect(await screen.findByText('Tu n’as pas de chapitre en cours.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Commencer un autre chapitre' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Terminés (1)' })).toBeInTheDocument();
  });

  it('invite aux séances du jour quand rien n’est commencé', async () => {
    server.use(
      http.get('/api/chapters', () => HttpResponse.json({ today: '2026-11-27', chapters: [] })),
    );

    renderWithProviders(<ChaptersPage />);

    expect(await screen.findByText(/apparaissent ici dès ta première séance/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Voir tes séances du jour' })).toHaveAttribute(
      'href',
      '/aujourdhui',
    );
  });

  it('signale une erreur serveur', async () => {
    server.use(http.get('/api/chapters', () => problem(500, 'about:blank')));

    renderWithProviders(<ChaptersPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent(/n’ont pas pu être chargés/);
  });
});
