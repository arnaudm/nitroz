import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import type { Trajectory } from '../types';
import { TrajectoryChart, titleOf } from './trajectory-chart';

const DATA: Trajectory = {
  start: '2026-11-02',
  exam: '2027-06-24',
  today: '2026-11-27',
  total: 136,
  started: 3,
  target: 15,
  projection: 30,
  gap: -12,
  firstStarts: ['2026-11-05', '2026-11-12', '2026-11-20'],
  until: 'exam',
};

describe('TrajectoryChart', () => {
  it('dit l’écart sans juger', () => {
    expect(titleOf(-6)).toBe('6 chapitres de retard sur la cible');
    expect(titleOf(3)).toBe('En avance de 3 chapitres sur la cible');
    expect(titleOf(0)).toBe('Pile sur la cible');
  });

  it('va jusqu’à l’examen, ou jusqu’à la fin de l’année pour une classe sans examen', () => {
    const { unmount } = render(<TrajectoryChart data={DATA} />);
    expect(
      screen.getByRole('heading', { name: 'Trajectoire jusqu’à l’examen' }),
    ).toBeInTheDocument();
    unmount();

    render(<TrajectoryChart data={{ ...DATA, until: 'end' }} />);

    expect(
      screen.getByRole('heading', { name: 'Trajectoire jusqu’à la fin de l’année' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/À ce rythme, 30 à la fin de l’année\./)).toBeInTheDocument();
  });

  it('décrit le graphe, ses lignes et leurs traits, et le donne en tableau', async () => {
    render(<TrajectoryChart data={DATA} />);

    expect(screen.getByText('12 chapitres de retard sur la cible')).toBeInTheDocument();
    expect(
      screen.getByText(/Chapitres commencés : 3 aujourd’hui, cible 15, 30 à\s+l’examen/),
    ).toBeInTheDocument();
    expect(screen.getByText('Cible (pointillés)')).toBeInTheDocument();
    expect(screen.getByText('À ce rythme (tirets)')).toBeInTheDocument();

    await userEvent.click(screen.getByText('Voir en tableau'));
    const rows = screen.getAllByRole('row');
    // l'en-tête, puis une ligne par semaine jusqu'à la semaine prochaine
    expect(rows[1]).toHaveTextContent('2 nov.');
    expect(rows.at(-1)).toHaveTextContent('…');
  });
});
