import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import type { PrintFiche } from '../types';
import { PrintPage } from './print-page';

const SHEET: PrintFiche = {
  code: 'M01',
  subject: 'maths',
  subjectName: 'Mathématiques',
  title: 'Calculs de base',
  kind: 'feuille',
  number: 1,
  duration: '15 min',
  calculator: false,
  html: [
    '<h2>Exercice 1 : Échauffement</h2>',
    '<p>a) 5 + 3 × 4 = <span data-q="M01-f1-ex1-a"></span></p>',
    '<p>b) Pair ? <span data-q="M01-f1-ex1-b" data-option="0"></span> oui <span data-q="M01-f1-ex1-b" data-option="1"></span> non</p>',
    '<div data-q="M01-f1-ex1-c"></div>',
  ].join(''),
  questions: [
    { ref: 'M01-f1-ex1-a', kind: 'text', required: true, math: false, label: 'a)', width: 6 },
    {
      ref: 'M01-f1-ex1-b',
      kind: 'check',
      required: true,
      math: false,
      options: 2,
      single: true,
      label: 'b) Pair ?',
    },
    { ref: 'M01-f1-ex1-c', kind: 'writing', required: true, math: false, lines: 2, label: 'c)' },
  ],
  expected: null,
  reference: 'M01-f1',
  generatedOn: '30/11/2026',
};

const renderPage = (fiche: PrintFiche, name = 'feuille-1') => {
  server.use(http.get(`/api/print/M01/${name}`, () => HttpResponse.json(fiche)));
  return renderWithProviders(<PrintPage />, {
    path: '/impression/:code/:fiche',
    route: `/impression/M01/${name}`,
  });
};

describe('PrintPage', () => {
  it('imprime la feuille vierge : l’en-tête, des champs vides, sans bilan', async () => {
    renderPage(SHEET);

    expect(await screen.findByRole('heading', { name: 'Calculs de base' })).toBeInTheDocument();
    expect(screen.getByText('Nitroz')).toBeInTheDocument();
    expect(screen.getByText('Mathématiques · M01')).toBeInTheDocument();
    expect(screen.getByText(/Feuille 1/)).toHaveTextContent(
      'Feuille 1 · ⏱ 15 min · Sans calculatrice · Date : ………………',
    );
    expect(screen.queryByText('Mon bilan :')).not.toBeInTheDocument();
    for (const radio of screen.getAllByRole('radio')) {
      expect(radio).not.toBeChecked();
    }
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    // le pied de chaque page
    expect(document.querySelector('style')?.textContent).toContain('Réf. M01-f1');
    expect(document.querySelector('style')?.textContent).toContain('Généré le 30/11/2026');
    await expect.poll(() => document.body.dataset.pret).toBe('1');
  });

  it('imprime le corrigé : la réponse attendue dans le champ, la bonne option cochée', async () => {
    renderPage(
      {
        ...SHEET,
        kind: 'corrige',
        reference: 'M01-f1-corrige',
        html: `${SHEET.html}<div class="box methode corrige-exercice"><h3 class="box-title">Corrigé de l’exercice 1</h3><p>5 + 12 = 17</p></div>`,
        expected: { 'M01-f1-ex1-a': { html: '17' }, 'M01-f1-ex1-b': { options: [1] } },
      },
      'corrige-1',
    );

    expect(await screen.findByText('17')).toBeInTheDocument();
    expect(screen.getByText(/Corrigé · Feuille 1/)).toHaveTextContent('Pour le parent');
    expect(screen.getByRole('radio', { name: 'b) Pair ? : non' })).toBeChecked();
    expect(screen.getByText('Corrigé de l’exercice 1')).toBeInTheDocument();
    expect(screen.queryByText('Mon bilan :')).not.toBeInTheDocument();
  });

  it('imprime la fiche de cours', async () => {
    renderPage(
      { ...SHEET, kind: 'cours', number: null, html: '<h1>1. Les priorités</h1>', questions: [] },
      'cours',
    );

    expect(await screen.findByText('Fiche de cours')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '1. Les priorités' })).toBeInTheDocument();
  });

  it('dit qu’une fiche est introuvable', async () => {
    server.use(http.get('/api/print/M01/feuille-3', () => problem(404, 'about:blank')));
    renderWithProviders(<PrintPage />, {
      path: '/impression/:code/:fiche',
      route: '/impression/M01/feuille-3',
    });

    expect(await screen.findByRole('heading', { name: 'Fiche introuvable' })).toBeInTheDocument();
  });
});
