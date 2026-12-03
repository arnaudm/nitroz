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
    { ref: 'M01-f1-ex2-b', kind: 'text', required: false, math: false, label: 'vite · Classe' },
  ],
  answers: {},
  locked: [],
  calculator: null,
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

// Un tableau vrai/faux à deux lignes, en choix unique
const trueFalse = (answers: Worksheet['answers'] = {}) =>
  aWorksheet({
    html: `<h2>Exercice 3 : Vrai ou faux ?</h2>
      <table><thead><tr><th>Phrase</th><th>Vrai</th><th>Faux</th></tr></thead><tbody>
      <tr><td>a) La guerre commence en 1916.</td><td><span data-q="H01-f1-ex3-a" data-option="0"></span></td><td><span data-q="H01-f1-ex3-a" data-option="1"></span></td></tr>
      <tr><td>b) Verdun a lieu en 1916.</td><td><span data-q="H01-f1-ex3-b" data-option="0"></span></td><td><span data-q="H01-f1-ex3-b" data-option="1"></span></td></tr>
      </tbody></table>`,
    questions: [
      {
        ref: 'H01-f1-ex3-a',
        kind: 'check',
        required: true,
        math: false,
        label: 'a) La guerre commence en 1916.',
        options: 2,
        single: true,
      },
      {
        ref: 'H01-f1-ex3-b',
        kind: 'check',
        required: true,
        math: false,
        label: 'b) Verdun a lieu en 1916.',
        options: 2,
        single: true,
      },
    ],
    answers,
  });

describe('WorksheetSection', () => {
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

  it('dit en tête de la feuille si la calculatrice est autorisée, et rien si la feuille ne le dit pas', () => {
    const { unmount } = renderSection(aWorksheet({ calculator: false }));
    expect(screen.getByText(/Sans calculatrice/)).toBeInTheDocument();
    unmount();

    renderSection(aWorksheet({ calculator: true }));
    expect(screen.getByText(/Calculatrice autorisée/)).toBeInTheDocument();
  });

  it('montre l’exemple rempli, sans en faire un champ', () => {
    renderSection(
      aWorksheet({
        html: `${aWorksheet().html}<p><em>Exemple :</em> août 1914 → <span class="exemple"><span class="sr-only">Exemple : </span><span class="valeur">E</span></span></p>`,
      }),
    );

    expect(screen.getByText('E', { selector: '.valeur' })).toBeInTheDocument();
    expect(screen.getAllByRole('textbox')).toHaveLength(3);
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

  describe('un choix unique', () => {
    it('s’affiche en boutons ronds : cocher Faux décoche Vrai', async () => {
      const saved: unknown[] = [];
      server.use(
        http.put('/api/study-sessions/7/answers/H01-f1-ex3-a', async ({ request }) => {
          saved.push(((await request.json()) as { value: unknown }).value);
          return new HttpResponse(null, { status: 204 });
        }),
      );
      renderSection(trueFalse());
      const vrai = screen.getByRole('radio', { name: 'a) La guerre commence en 1916. : Vrai' });
      const faux = screen.getByRole('radio', { name: 'a) La guerre commence en 1916. : Faux' });

      await userEvent.click(vrai);
      await userEvent.click(faux);

      expect(faux).toBeChecked();
      expect(vrai).not.toBeChecked();
      expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
      await waitFor(() => expect(saved.at(-1)).toEqual([1]));
    });

    it('se coche au clavier : les flèches passent d’une option à l’autre', async () => {
      renderSection(trueFalse({ 'H01-f1-ex3-a': [0] }));
      const vrai = screen.getByRole('radio', { name: 'a) La guerre commence en 1916. : Vrai' });

      vrai.focus();
      await userEvent.keyboard('{ArrowRight}');

      expect(
        screen.getByRole('radio', { name: 'a) La guerre commence en 1916. : Faux' }),
      ).toBeChecked();
      expect(vrai).not.toBeChecked();
    });

    it('montre une réponse enregistrée avec deux options, et un clic ne garde que la sienne', async () => {
      renderSection(trueFalse({ 'H01-f1-ex3-a': [0, 1] }));
      const vrai = screen.getByRole('radio', { name: 'a) La guerre commence en 1916. : Vrai' });
      const faux = screen.getByRole('radio', { name: 'a) La guerre commence en 1916. : Faux' });

      expect(vrai).toBeChecked();
      expect(faux).toBeChecked();

      await userEvent.click(faux);

      expect(faux).toBeChecked();
      expect(vrai).not.toBeChecked();
    });
  });

  it('prévient quand une réponse n’a pas pu être enregistrée', async () => {
    server.use(http.put('/api/study-sessions/7/answers/:ref', () => problem(500, 'about:blank')));
    renderSection();

    await userEvent.type(screen.getByRole('textbox', { name: 'a) 5 + 3 =' }), '8');

    expect(await screen.findByRole('alert')).toHaveTextContent(/n’a pas pu être enregistrée/);
  });

  it('montre que la correction est en cours tant que le serveur corrige', async () => {
    let release!: () => void;
    const corrected = new Promise<void>((resolve) => {
      release = resolve;
    });
    server.use(
      http.post('/api/study-sessions/7/submit', async () => {
        await corrected;
        return problem(500, 'about:blank');
      }),
    );
    renderSection(
      aWorksheet({
        answers: { 'M01-f1-ex1-a': '8', 'M01-f1-ex1-b': '8', 'M01-f1-ex2-a': [0] },
      }),
    );

    await userEvent.click(screen.getByRole('button', { name: 'Valider ma feuille' }));

    const busy = await screen.findByRole('button', { name: 'Correction en cours…' });
    expect(busy).toBeDisabled();
    expect(busy).toHaveAttribute('aria-busy', 'true');
    // le renard hoche la tête pendant la correction
    expect(busy.querySelector('[data-mascot="tete"]')).not.toBeNull();

    release();

    expect(await screen.findByRole('button', { name: 'Valider ma feuille' })).toBeEnabled();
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
