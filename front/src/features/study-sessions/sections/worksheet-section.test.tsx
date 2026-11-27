import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import type { StudySession, Worksheet } from '../types';
import { WorksheetSection } from './worksheet-section';

const aWorksheet = (overrides: Partial<Worksheet> = {}): Worksheet => ({
  number: 1,
  attempt: 1,
  html: `<h2>Exercice 1 : Calculer</h2>
    <p>a) 5 + 3 = <span data-q="M01-f1-ex1-a"></span></p>
    <div data-q="M01-f1-ex1-b"></div>
    <h2>Exercice 2 : Choisir</h2>
    <p>1. Élu pour : <span data-q="M01-f1-ex2-a" data-option="0"></span> 5 ans <span data-q="M01-f1-ex2-a" data-option="1"></span> 7 ans</p>
    <table><thead><tr><th>Mot</th><th>Classe</th></tr></thead><tbody><tr><td>vite</td><td><span data-q="M01-f1-ex2-b"></span></td></tr></tbody></table>`,
  questions: [
    { ref: 'M01-f1-ex1-a', kind: 'text', required: true, math: false, label: 'a) 5 + 3 =' },
    { ref: 'M01-f1-ex1-b', kind: 'calc', required: true, math: false, label: 'Calcule', lines: 3 },
    {
      ref: 'M01-f1-ex2-a',
      kind: 'check',
      required: true,
      math: false,
      label: '1. Élu pour',
      options: 2,
    },
    { ref: 'M01-f1-ex2-b', kind: 'cell', required: false, math: false, label: 'vite · Classe' },
  ],
  answers: {},
  locked: [],
  redo: [],
  previous: {},
  hints: {},
  ...overrides,
});

const aSession = (worksheet: Worksheet): StudySession => ({
  id: 7,
  kind: 'new',
  step: 'worksheet',
  chapter: {
    code: 'M01',
    title: 'Calculs de base',
    subject: 'maths',
    subjectName: 'Mathématiques',
  },
  stars: 0,
  lessonHtml: null,
  reminderHtml: null,
  worksheet,
  result: null,
  summary: null,
});

const renderSection = (worksheet = aWorksheet()) =>
  renderWithProviders(<WorksheetSection session={aSession(worksheet)} worksheet={worksheet} />);

describe('WorksheetSection', () => {
  it('à l’essai suivant, montre sous chaque question l’ancienne réponse et son indice', () => {
    const worksheet = aWorksheet({
      attempt: 2,
      redo: ['M01-f1-ex1-a'],
      previous: { 'M01-f1-ex1-a': '9' },
      hints: { 'M01-f1-ex1-a': 'Relis l’encadré « Méthode » de la fiche.' },
    });

    renderWithProviders(<WorksheetSection session={aSession(worksheet)} worksheet={worksheet} />);

    expect(screen.getByText('Ta réponse d’avant : 9')).toBeInTheDocument();
    expect(screen.getByText('Relis l’encadré « Méthode » de la fiche.')).toBeInTheDocument();
  });

  it('place un champ à chaque marque de la feuille', () => {
    renderSection();

    expect(screen.getByRole('textbox', { name: 'a) 5 + 3 =' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Calcule' })).toHaveAttribute(
      'placeholder',
      'Ton calcul et ta réponse',
    );
    expect(screen.getByRole('checkbox', { name: '1. Élu pour : 5 ans' })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: '1. Élu pour : 7 ans' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'vite · Classe' })).toBeInTheDocument();
  });

  it('compte les réponses obligatoires et ne valide qu’une feuille complète', async () => {
    renderSection();
    const submit = screen.getByRole('button', { name: 'Valider ma feuille' });

    expect(screen.getByText('0 réponse sur 3')).toBeInTheDocument();
    expect(submit).toBeDisabled();

    await userEvent.type(screen.getByRole('textbox', { name: 'a) 5 + 3 =' }), '8');
    await userEvent.type(screen.getByRole('textbox', { name: 'Calcule' }), '5 + 3 = 8');
    await userEvent.click(screen.getByRole('checkbox', { name: '1. Élu pour : 5 ans' }));

    expect(screen.getByText('3 réponses sur 3')).toBeInTheDocument();
    expect(submit).toBeEnabled();
  });

  it('enregistre une réponse quand on s’arrête de taper', async () => {
    const saved: Record<string, unknown> = {};
    server.use(
      http.put('/api/study-sessions/7/answers/:ref', async ({ params, request }) => {
        saved[String(params.ref)] = ((await request.json()) as { value: unknown }).value;
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderSection();

    await userEvent.type(screen.getByRole('textbox', { name: 'a) 5 + 3 =' }), '18');
    await userEvent.click(screen.getByRole('checkbox', { name: '1. Élu pour : 7 ans' }));

    await waitFor(() => expect(saved).toEqual({ 'M01-f1-ex1-a': '18', 'M01-f1-ex2-a': [1] }));
  });

  it('reprend les réponses déjà saisies', () => {
    renderSection(aWorksheet({ answers: { 'M01-f1-ex1-a': '8', 'M01-f1-ex2-a': [1] } }));

    expect(screen.getByRole('textbox', { name: 'a) 5 + 3 =' })).toHaveValue('8');
    expect(screen.getByRole('checkbox', { name: '1. Élu pour : 7 ans' })).toBeChecked();
    expect(screen.getByText('2 réponses sur 3')).toBeInTheDocument();
  });

  it('envoie ce qui attend encore, puis valide', async () => {
    const calls: string[] = [];
    server.use(
      http.put('/api/study-sessions/7/answers/:ref', ({ params }) => {
        calls.push(`answer ${String(params.ref)}`);
        return new HttpResponse(null, { status: 204 });
      }),
      http.post('/api/study-sessions/7/submit', () => {
        calls.push('submit');
        return HttpResponse.json({});
      }),
    );
    renderSection(aWorksheet({ answers: { 'M01-f1-ex1-b': '8', 'M01-f1-ex2-a': [0] } }));

    await userEvent.type(screen.getByRole('textbox', { name: 'a) 5 + 3 =' }), '8');
    await userEvent.click(screen.getByRole('button', { name: 'Valider ma feuille' }));

    await waitFor(() => expect(calls).toEqual(['answer M01-f1-ex1-a', 'submit']));
  });

  it('prévient quand une réponse n’a pas pu être enregistrée', async () => {
    server.use(http.put('/api/study-sessions/7/answers/:ref', () => problem(500, 'about:blank')));
    renderSection();

    await userEvent.type(screen.getByRole('textbox', { name: 'a) 5 + 3 =' }), '8');

    expect(await screen.findByRole('alert')).toHaveTextContent(/n’a pas pu être enregistrée/);
  });

  it('à l’essai suivant, garde les justes et fait reprendre seulement les autres', () => {
    renderSection(
      aWorksheet({
        attempt: 2,
        answers: { 'M01-f1-ex1-b': '5 + 3 = 8', 'M01-f1-ex2-a': [0] },
        locked: ['M01-f1-ex1-b', 'M01-f1-ex2-a'],
        redo: ['M01-f1-ex1-a'],
        previous: {},
        hints: {},
      }),
    );

    expect(screen.getByText('Reprends la question à revoir')).toBeInTheDocument();
    expect(screen.getByText('0 réponse sur 1')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Calcule' })).toHaveAttribute('readonly');
    expect(screen.getByRole('checkbox', { name: '1. Élu pour : 5 ans' })).toBeDisabled();
    expect(screen.getByRole('textbox', { name: 'a) 5 + 3 =' })).toHaveAttribute(
      'data-etat',
      'redo',
    );
    expect(screen.getByText(/essai 2 sur 3/)).toBeInTheDocument();
  });

  it('prévient quand la feuille n’a pas pu être validée', async () => {
    server.use(http.post('/api/study-sessions/7/submit', () => problem(500, 'about:blank')));
    renderSection(
      aWorksheet({
        answers: { 'M01-f1-ex1-a': '8', 'M01-f1-ex1-b': '8', 'M01-f1-ex2-a': [0] },
      }),
    );

    await userEvent.click(screen.getByRole('button', { name: 'Valider ma feuille' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/n’a pas pu être validée/);
  });
});
