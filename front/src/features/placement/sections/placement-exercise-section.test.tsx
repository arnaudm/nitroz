import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';

import { aPlacement, problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import type { PlacementAnswer } from '../types';
import { PlacementExerciseSection } from './placement-exercise-section';

const placement = aPlacement();
const exercise = placement.exercises[0];

const renderExercise = (onDone = vi.fn()) => {
  renderWithProviders(
    <PlacementExerciseSection
      placement={placement}
      exercise={exercise}
      position={1}
      total={2}
      onDone={onDone}
    />,
  );
  return onDone;
};

// Les réponses reçues par l'API au prochain envoi
const captureAnswers = () => {
  const sent: PlacementAnswer[] = [];
  server.use(
    http.put('/api/placement/current/exercises/:number', async ({ request }) => {
      const body = (await request.json()) as { answers: PlacementAnswer[] };
      sent.push(...body.answers);
      return HttpResponse.json(placement);
    }),
  );
  return sent;
};

describe('PlacementExerciseSection', () => {
  it('montre l’exercice et invite à passer plutôt qu’à deviner', async () => {
    renderExercise();

    expect(screen.getByText('Exercice 1 : Des calculs tout simples')).toBeInTheDocument();
    expect(screen.getByText('Exercice 1 sur 2')).toBeInTheDocument();
    expect(screen.getByText(/laisse vide et passe à la suite/)).toBeInTheDocument();
  });

  it('envoie la réponse saisie et le temps qu’elle a pris', async () => {
    const user = userEvent.setup();
    const sent = captureAnswers();
    const onDone = renderExercise();

    await user.type(await screen.findByRole('textbox'), '14');
    await user.click(screen.getByRole('button', { name: 'Exercice suivant' }));

    await waitFor(() => expect(onDone).toHaveBeenCalled());
    expect(sent).toHaveLength(1);
    expect(sent[0].ref).toBe('BILAN-f1-ex1-a');
    expect(sent[0].value).toBe('14');
    expect(sent[0].ms).toBeGreaterThanOrEqual(0);
  });

  it('envoie une question laissée vide, sans temps', async () => {
    const user = userEvent.setup();
    const sent = captureAnswers();
    renderExercise();

    await user.click(screen.getByRole('button', { name: 'Exercice suivant' }));

    await waitFor(() => expect(sent).toHaveLength(1));
    expect(sent[0].value).toBeNull();
    expect(sent[0].ms).toBeNull();
  });

  it('ne montre jamais le temps à l’élève', async () => {
    const user = userEvent.setup();
    renderExercise();

    await user.type(await screen.findByRole('textbox'), '14');

    expect(screen.queryByText(/seconde/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('timer')).not.toBeInTheDocument();
  });

  it('dit que l’envoi a échoué sans perdre la saisie', async () => {
    const user = userEvent.setup();
    server.use(
      http.put('/api/placement/current/exercises/:number', () =>
        problem(500, '/problems/server-error'),
      ),
    );
    renderExercise();

    await user.type(await screen.findByRole('textbox'), '14');
    await user.click(screen.getByRole('button', { name: 'Exercice suivant' }));

    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(/n’ont pas pu être envoyées/),
    );
    expect(screen.getByRole('textbox')).toHaveValue('14');
  });

  it('propose de voir le résultat au dernier exercice', () => {
    renderWithProviders(
      <PlacementExerciseSection
        placement={placement}
        exercise={exercise}
        position={2}
        total={2}
        onDone={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: 'Voir par où commencer' })).toBeInTheDocument();
  });
});
