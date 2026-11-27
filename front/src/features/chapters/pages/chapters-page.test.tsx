import { screen } from '@testing-library/react';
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
      mastered: false,
      ongoing: false,
    },
  ],
};

describe('ChaptersPage', () => {
  it('liste les chapitres commencés, avec étoiles et prochaine étape', async () => {
    server.use(http.get('/api/chapters', () => HttpResponse.json(list)));

    renderWithProviders(<ChaptersPage />);

    expect(await screen.findByRole('link', { name: /M01.+Calculs de base/ })).toHaveAttribute(
      'href',
      '/chapitre/M01',
    );
    expect(screen.getByText('Feuille 2, dans 2 jours')).toBeInTheDocument();
    expect(screen.getByText('Maîtrisé')).toBeInTheDocument();
    expect(screen.getByText('3 étoiles sur 3')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Commencer un autre chapitre' })).toBeInTheDocument();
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
