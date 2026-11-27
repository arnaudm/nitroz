import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { aStudySession, aToday, problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import type { Subject } from '../types';
import { SubjectsPage } from './subjects-page';

const proposal = aToday().sessions[0];

const SUBJECTS: Subject[] = [
  {
    code: 'maths',
    name: 'Mathématiques',
    started: 0,
    proposedToday: true,
    proposal,
    others: [{ code: 'M02', title: 'Puissances', stars: 0 }],
  },
  {
    code: 'emc',
    name: 'EMC',
    started: 2,
    proposedToday: false,
    proposal: null,
    others: [],
  },
];

const renderPage = (route = '/aujourdhui/matieres') => {
  server.use(http.get('/api/today/subjects', () => HttpResponse.json({ subjects: SUBJECTS })));
  return renderWithProviders(<SubjectsPage />, { route });
};

describe('SubjectsPage', () => {
  it('liste les matières, avec les chapitres commencés et celle proposée aujourd’hui', async () => {
    renderPage();

    expect(await screen.findByRole('button', { name: /Mathématiques/ })).toHaveTextContent(
      'proposée aujourd’hui',
    );
    expect(screen.getByText('Pas encore commencée')).toBeInTheDocument();
    expect(screen.getByText('2 chapitres commencés · tout est acquis')).toBeInTheDocument();
    expect(screen.getByText('Choisis une matière')).toBeInTheDocument();
  });

  it('propose le prochain chapitre de la matière choisie et le lance', async () => {
    let body: unknown;
    server.use(
      http.post('/api/study-sessions', async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(aStudySession(), { status: 201 });
      }),
    );
    renderPage();

    await userEvent.click(await screen.findByRole('button', { name: /Mathématiques/ }));

    expect(screen.getByRole('button', { name: /Mathématiques/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByText('Proposé')).toBeInTheDocument();
    expect(screen.getByText('Un autre chapitre de Mathématiques')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /M02.+Puissances/ })).toHaveAttribute(
      'href',
      '/chapitre/M02',
    );

    await userEvent.click(screen.getByRole('button', { name: 'Lancer la séance' }));
    await expect
      .poll(() => screen.getByTestId('location').textContent)
      .toBe('/chapitre/M01/seance/cours');
    expect(body).toEqual({ chapter: 'M01', origin: 'subject' });
  });

  it('dit quand tout est acquis dans la matière', async () => {
    renderPage('/aujourdhui/matieres?matiere=emc');

    expect(await screen.findByText('Tout est acquis en EMC')).toBeInTheDocument();
  });

  it('signale une erreur serveur', async () => {
    server.use(http.get('/api/today/subjects', () => problem(500, 'about:blank')));
    renderWithProviders(<SubjectsPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent(/n’ont pas pu être chargées/);
  });
});
