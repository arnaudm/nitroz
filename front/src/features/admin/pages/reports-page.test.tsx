import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import type { ReportRow } from '../types';
import { ReportsPage } from './reports-page';

const REPORT: ReportRow = {
  id: 3,
  createdAt: '2026-11-30T09:00:00Z',
  chapter: 'M05 · Calcul littéral',
  sheet: 'Feuille 1',
  question: { label: 'M05-f1-ex2-b · b) Développe', given: 'x^2+3x', expected: '$x^2+3x$' },
  message: 'Je pense que c’est juste',
  accountId: 7,
  role: 'student',
  handled: false,
};

describe('ReportsPage', () => {
  it('liste les signalements à traiter et en marque un comme traité', async () => {
    let body: unknown;
    server.use(
      http.get('/api/admin/reports', ({ request }) =>
        HttpResponse.json({
          reports: new URL(request.url).searchParams.get('handled') === 'oui' ? [] : [REPORT],
        }),
      ),
      http.put('/api/admin/reports/3', async ({ request }) => {
        body = await request.json();
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderWithProviders(<ReportsPage />);

    expect(
      await screen.findByRole('heading', { name: 'M05 · Calcul littéral · Feuille 1' }),
    ).toBeInTheDocument();
    expect(screen.getByText('x^2+3x')).toBeInTheDocument();
    expect(screen.getByText('Je pense que c’est juste')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'voir le compte' })).toHaveAttribute(
      'href',
      '/admin/comptes/7',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Marquer comme traité' }));
    expect(body).toEqual({ handled: true });

    await userEvent.click(screen.getByRole('button', { name: 'Traités' }));
    expect(await screen.findByText('Aucun signalement traité.')).toBeInTheDocument();
  });

  it('n’existe pas pour qui n’administre pas le site', async () => {
    server.use(http.get('/api/admin/reports', () => problem(404, '/problems/not-found')));

    renderWithProviders(<ReportsPage />);

    expect(
      await screen.findByRole('heading', { name: 'Cette page n’existe pas' }),
    ).toBeInTheDocument();
  });

  it('signale une erreur serveur', async () => {
    server.use(http.get('/api/admin/reports', () => problem(500, 'about:blank')));

    renderWithProviders(<ReportsPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent('n’ont pas pu être chargés');
  });
});
