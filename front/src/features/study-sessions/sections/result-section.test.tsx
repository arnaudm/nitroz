import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import type { Result, StudySession, Worksheet } from '../types';
import { ResultSection } from './result-section';

const worksheet: Worksheet = {
  number: 1,
  attempt: 1,
  html: `<p>a) 5 + 3 × 4 = <span data-q="M01-f1-ex1-a"></span></p>
    <p>b) (5 + 3) × 4 = <span data-q="M01-f1-ex1-b"></span></p>
    <div data-q="M01-f1-ex1-c"></div>`,
  questions: [
    { ref: 'M01-f1-ex1-a', kind: 'text', required: true, math: false, label: 'a) 5 + 3 × 4 =' },
    { ref: 'M01-f1-ex1-b', kind: 'text', required: true, math: false, label: 'b) (5 + 3) × 4 =' },
    { ref: 'M01-f1-ex1-c', kind: 'calc', required: true, math: false, label: 'Calcule', lines: 2 },
  ],
  answers: { 'M01-f1-ex1-a': '17', 'M01-f1-ex1-b': '24', 'M01-f1-ex1-c': '30 − 4 = 26' },
  locked: [],
  calculator: null,
};

const aResult = (overrides: Partial<Result> = {}): Result => ({
  score: 50,
  passed: false,
  attempt: 1,
  marks: { 'M01-f1-ex1-a': true, 'M01-f1-ex1-b': false, 'M01-f1-ex1-c': null },
  hints: {},
  exerciseHints: { 0: 'Relis la partie de la fiche de cours qui en parle, puis réessaie.' },
  feedback: {},
  redoCount: 1,
  improved: null,
  editable: ['M01-f1-ex1-b', 'M01-f1-ex1-c'],
  pending: false,
  canRetry: true,
  aiUngraded: 0,
  ...overrides,
});

const session = (result: Result): StudySession => ({
  id: 7,
  kind: 'new',
  step: 'result',
  chapter: {
    code: 'M01',
    title: 'Calculs de base',
    subject: 'maths',
    subjectName: 'Mathématiques',
  },
  stars: 0,
  lessonHtml: '<h2>1. Les priorités opératoires</h2><p>Les parenthèses d’abord.</p>',
  reminderHtml: null,
  worksheet,
  result,
  summary: null,
});

const renderResult = (result = aResult(), back?: { to: string; label: string }) =>
  renderWithProviders(
    <ResultSection session={session(result)} worksheet={worksheet} result={result} back={back} />,
  );

describe('ResultSection', () => {
  it('une feuille réussie se corrige si on veut : le corrigé reste l’action principale', async () => {
    renderResult(aResult({ score: 85, passed: true }));

    expect(screen.getByRole('button', { name: 'Voir le corrigé' })).toHaveClass('bg-action');
    expect(
      screen.getByText('Tu peux encore corriger les questions en orange.'),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Valider mes corrections' }),
    ).not.toBeInTheDocument();

    await userEvent.type(
      screen.getByRole('textbox', { name: 'b) (5 + 3) × 4 =, à revoir, modifiable' }),
      '0',
    );

    expect(screen.getByRole('button', { name: 'Valider mes corrections' })).toHaveClass(
      'bg-action',
    );
    expect(screen.getByRole('button', { name: 'Voir le corrigé' })).not.toHaveClass('bg-action');
  });

  it('une feuille réussie partout ne propose que le corrigé', () => {
    renderResult(
      aResult({ score: 100, passed: true, canRetry: false, redoCount: 0, editable: [] }),
    );

    expect(screen.queryByText(/Tu peux encore corriger/)).not.toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'b) (5 + 3) × 4 =' })).toHaveAttribute('readonly');
  });

  it('dit ce qui a changé depuis l’essai d’avant', () => {
    renderResult(aResult({ attempt: 2, score: 100, passed: true, improved: 2, redoCount: 0 }));

    expect(screen.getByText('2 questions de plus sont justes.')).toBeInTheDocument();
  });

  it('marque chaque réponse juste ou à revoir, sans montrer la bonne réponse', () => {
    renderResult();

    const right = screen.getByRole('textbox', { name: 'a) 5 + 3 × 4 =' });
    const wrong = screen.getByRole('textbox', { name: /^b\) \(5 \+ 3\) × 4 =/ });
    expect(right).toHaveAttribute('readonly');
    expect(right).toHaveAttribute('data-etat', 'ok');
    expect(wrong).toHaveAttribute('data-etat', 'redo');
    expect(wrong).toHaveAttribute('aria-invalid', 'true');
    expect(wrong).toHaveValue('24');
    expect(screen.getByText('à revoir')).toBeInTheDocument();
    expect(screen.getByText(/Relis la partie de la fiche de cours/)).toBeInTheDocument();
    expect(screen.queryByText('32')).not.toBeInTheDocument();
    // la zone de calcul est hors note : ni juste, ni à revoir
    expect(screen.getByRole('textbox', { name: 'Calcule' })).not.toHaveAttribute('data-etat');
  });

  it('montre sous la question ce que l’IA a relevé, à la place de l’indice', () => {
    renderResult(
      aResult({
        marks: { 'M01-f1-ex1-a': true, 'M01-f1-ex1-b': true, 'M01-f1-ex1-c': false },
        hints: { 'M01-f1-ex1-c': 'Écris chaque étape sur une ligne : l’erreur se voit mieux.' },
        exerciseHints: {},
        feedback: { 'M01-f1-ex1-c': 'Tu as fait la soustraction avant la division.' },
      }),
    );

    expect(screen.getByText('Tu as fait la soustraction avant la division.')).toBeInTheDocument();
    expect(screen.queryByText(/Écris chaque étape/)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Revoir le cours' })).toBeInTheDocument();
  });

  it('dit qu’une réponse est presque juste, et garde l’indice de l’exercice', () => {
    const generic = 'Relis la partie de la fiche de cours qui en parle, puis réessaie.';
    renderResult(
      aResult({
        marks: { 'M01-f1-ex1-a': false, 'M01-f1-ex1-b': false, 'M01-f1-ex1-c': null },
        exerciseHints: { 0: generic },
        feedback: { 'M01-f1-ex1-a': 'Presque ! Vérifie les accents.' },
        redoCount: 2,
        editable: ['M01-f1-ex1-a', 'M01-f1-ex1-b', 'M01-f1-ex1-c'],
      }),
    );

    expect(screen.getByText('Presque ! Vérifie les accents.')).toBeInTheDocument();
    expect(screen.getAllByText(generic)).toHaveLength(1);
    expect(screen.getAllByRole('button', { name: 'Revoir le cours' })).toHaveLength(2);
  });

  it('place l’indice d’un exercice sous tout l’exercice, pas sous une de ses questions', () => {
    const hint = 'Relis la consigne et l’exemple de l’exercice, puis réessaie.';
    const result = aResult({ exerciseHints: { 1: hint } });
    const html = `<h2>Exercice 1</h2>
      <div class="colonnes"><div>
        <p>a) <span data-q="M01-f1-ex1-a"></span></p>
        <p>b) <span data-q="M01-f1-ex1-b"></span></p>
      </div><div><div data-q="M01-f1-ex1-c"></div></div></div>
      <h2>Exercice 2</h2>`;
    renderWithProviders(
      <ResultSection
        session={session(result)}
        worksheet={{ ...worksheet, html }}
        result={result}
      />,
    );

    const block = screen.getByText(hint).closest('.fin-exercice');
    expect(block?.nextElementSibling).toHaveTextContent('Exercice 2');
    expect(block?.closest('.colonnes')).toBeNull();
  });

  it('fait corriger sur place, enregistre la correction, puis la valide', async () => {
    const calls: string[] = [];
    server.use(
      http.put('/api/study-sessions/7/answers/:ref', async ({ params, request }) => {
        calls.push(`answer ${String(params.ref)} ${JSON.stringify(await request.json())}`);
        return new HttpResponse(null, { status: 204 });
      }),
      http.post('/api/study-sessions/7/submit', () => {
        calls.push('submit');
        return HttpResponse.json({});
      }),
    );
    renderResult();

    expect(screen.getByText('50 %')).toBeInTheDocument();
    expect(
      screen.getByText('Corrige les questions en orange, puis valide.', { exact: false }),
    ).toBeInTheDocument();
    expect(screen.getByText('Essai 1 sur 3')).toBeInTheDocument();
    // la juste reste verrouillée, la question à revoir garde sa réponse et se modifie
    expect(screen.getByRole('textbox', { name: 'a) 5 + 3 × 4 =' })).toHaveAttribute('readonly');
    const wrong = screen.getByRole('textbox', { name: 'b) (5 + 3) × 4 =, à revoir, modifiable' });
    expect(wrong).toHaveValue('24');
    expect(wrong).toHaveAttribute('data-modifiable');
    await userEvent.clear(wrong);
    await userEvent.type(wrong, '32');
    await userEvent.click(screen.getByRole('button', { name: 'Valider mes corrections' }));

    await waitFor(() => expect(calls).toEqual(['answer M01-f1-ex1-b {"value":"32"}', 'submit']));
  });

  it('montre la validation tout de suite quand des corrections sont déjà commencées', () => {
    renderResult(aResult({ pending: true }));

    expect(screen.getByRole('button', { name: 'Valider mes corrections' })).toBeInTheDocument();
  });

  it('montre que les corrections sont en cours de correction tant que le serveur corrige', async () => {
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
    renderResult(aResult({ pending: true }));

    await userEvent.click(screen.getByRole('button', { name: 'Valider mes corrections' }));

    const busy = await screen.findByRole('button', { name: 'Correction en cours…' });
    expect(busy).toBeDisabled();
    expect(busy).toHaveAttribute('aria-busy', 'true');

    release();

    expect(await screen.findByRole('button', { name: 'Valider mes corrections' })).toBeEnabled();
  });

  it('dit qu’une réponse vide empêche de valider', async () => {
    server.use(
      http.post('/api/study-sessions/7/submit', () =>
        problem(400, '/problems/missing-answers', [
          { path: 'M01-f1-ex1-b', code: 'missing', message: 'Une réponse manque ici.' },
        ]),
      ),
    );
    renderResult(aResult({ pending: true }));

    await userEvent.click(screen.getByRole('button', { name: 'Valider mes corrections' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Une réponse est vide');
  });

  it('dit ce qui a changé et l’essai, après une correction validée', () => {
    renderResult(aResult({ attempt: 2, improved: 0 }));

    expect(screen.getByText('Pas de question de plus juste cette fois.')).toBeInTheDocument();
    expect(screen.getByText('Essai 2 sur 3')).toBeInTheDocument();
  });

  it('mène à la fiche de cours, depuis l’indice comme depuis le lien', async () => {
    renderResult();
    expect(screen.getByRole('link', { name: 'Relire la fiche' })).toHaveAttribute(
      'href',
      '/chapitre/M01/seance/cours',
    );

    await userEvent.click(screen.getByRole('button', { name: 'Revoir le cours' }));

    await expect
      .poll(() => screen.getByTestId('location').textContent)
      .toBe('/chapitre/M01/seance/cours');
  });

  it('laisse signaler une question à revoir, et la feuille entière', () => {
    renderResult();

    expect(
      screen.getAllByRole('button', { name: 'Je pense que ma réponse est juste' }),
    ).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Signaler une erreur' })).toBeInTheDocument();
  });

  it('relu depuis le corrigé, ne propose plus que le retour', () => {
    renderResult(aResult(), { to: '/chapitre/M01/seance/corrige-1', label: 'Retour au corrigé' });

    expect(screen.getByRole('link', { name: 'Retour au corrigé' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'b) (5 + 3) × 4 =' })).toHaveAttribute('readonly');
  });

  it('annonce l’étoile et le corrigé quand la feuille est réussie', async () => {
    let opened = false;
    server.use(
      http.post('/api/study-sessions/7/answer-key', () => {
        opened = true;
        return HttpResponse.json({});
      }),
    );
    renderResult(aResult({ score: 85, passed: true, canRetry: false, redoCount: 0 }));

    expect(screen.getByText('Feuille réussie !')).toBeInTheDocument();
    expect(screen.getByText('La 1re étoile s’allume au bilan.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Voir le corrigé' }));

    expect(opened).toBe(true);
  });

  it('renvoie au corrigé après le 3e essai, l’étoile attend', () => {
    renderResult(aResult({ attempt: 3, canRetry: false, editable: [] }));

    expect(screen.getByText('Le corrigé va t’aider à comprendre')).toBeInTheDocument();
    expect(
      screen.getByText('Le chapitre reviendra bientôt : l’étoile t’attend.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'b) (5 + 3) × 4 =' })).toHaveAttribute('readonly');
  });

  it('dit quand une rédaction n’a pas pu être corrigée par l’IA', () => {
    renderResult(aResult({ aiUngraded: 1 }));

    expect(
      screen.getByText(
        'Ta réponse rédigée n’a pas pu être corrigée cette fois : elle ne compte pas dans la note.',
      ),
    ).toBeInTheDocument();
  });

  it('dit quand la feuille n’est pas encore corrigée automatiquement', () => {
    renderResult(
      aResult({
        score: null,
        passed: null,
        canRetry: false,
        marks: {},
        hints: {},
        exerciseHints: {},
        feedback: {},
      }),
    );

    expect(screen.getByText(/pas encore corrigée automatiquement/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Voir le corrigé' })).toBeInTheDocument();
  });
});
