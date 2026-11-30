import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import { ReportError } from './report-error';

describe('ReportError', () => {
  it('envoie le signalement depuis une petite fenêtre, message facultatif', async () => {
    let body: unknown;
    server.use(
      http.post('/api/error-reports', async ({ request }) => {
        body = await request.json();
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderWithProviders(<ReportError chapter="M05" sheet="feuille-2" />);

    // une icône seule : sa phrase est dans l'infobulle
    const trigger = screen.getByRole('button', { name: 'Signaler une erreur' });
    expect(trigger).toHaveTextContent(/^$/);
    await userEvent.click(trigger);
    expect(screen.getByText('M05 · Feuille 2')).toBeInTheDocument();
    await userEvent.type(
      screen.getByRole('textbox', { name: /Qu’est-ce qui ne va pas/ }),
      'Le 3b est faux',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Envoyer' }));

    expect(
      await screen.findByText('Merci, c’est envoyé. On corrige la fiche si besoin.'),
    ).toBeInTheDocument();
    expect(body).toEqual({ chapter: 'M05', sheet: 'feuille-2', message: 'Le 3b est faux' });
  });

  it('signale une question : « Je pense que ma réponse est juste »', async () => {
    let body: unknown;
    server.use(
      http.post('/api/error-reports', async ({ request }) => {
        body = await request.json();
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderWithProviders(<ReportError chapter="M01" sheet="feuille-1" question="M01-f1-ex1-a" />);

    const trigger = screen.getByRole('button', { name: 'Je pense que ma réponse est juste' });
    expect(trigger).toHaveTextContent(/^$/);
    await userEvent.click(trigger);
    await userEvent.click(screen.getByRole('button', { name: 'Envoyer' }));

    await screen.findByText(/Merci, c’est envoyé/);
    expect(body).toEqual({
      chapter: 'M01',
      sheet: 'feuille-1',
      question: 'M01-f1-ex1-a',
      message: '',
    });
  });

  it('vouvoie un adulte', async () => {
    server.use(http.post('/api/error-reports', () => new HttpResponse(null, { status: 204 })));
    renderWithProviders(<ReportError chapter="M01" sheet="corrige-1" formal />);

    await userEvent.click(screen.getByRole('button', { name: 'Signaler une erreur' }));
    await userEvent.click(screen.getByRole('button', { name: 'Envoyer' }));

    expect(await screen.findByText(/Nous corrigeons la fiche/)).toBeInTheDocument();
  });

  it('dit calmement quand le plafond du jour est atteint', async () => {
    server.use(
      http.post('/api/error-reports', () =>
        HttpResponse.json(
          {
            type: '/problems/too-many-reports',
            status: 429,
            detail: 'Tu as déjà envoyé beaucoup de signalements aujourd’hui, on les lit d’abord.',
          },
          { status: 429 },
        ),
      ),
    );
    renderWithProviders(<ReportError chapter="M01" sheet="cours" />);

    await userEvent.click(screen.getByRole('button', { name: 'Signaler une erreur' }));
    await userEvent.click(screen.getByRole('button', { name: 'Envoyer' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Tu as déjà envoyé beaucoup de signalements aujourd’hui',
    );
  });

  it('signale une erreur serveur', async () => {
    server.use(http.post('/api/error-reports', () => problem(500, 'about:blank')));
    renderWithProviders(<ReportError chapter="M01" sheet="cours" />);

    await userEvent.click(screen.getByRole('button', { name: 'Signaler une erreur' }));
    await userEvent.click(screen.getByRole('button', { name: 'Envoyer' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('L’envoi n’a pas marché');
  });

  it('rend le focus au lien en fermant', async () => {
    renderWithProviders(<ReportError chapter="M01" sheet="cours" />);
    const link = screen.getByRole('button', { name: 'Signaler une erreur' });

    await userEvent.click(link);
    await userEvent.click(screen.getByRole('button', { name: 'Annuler' }));

    expect(link).toHaveFocus();
  });
});
