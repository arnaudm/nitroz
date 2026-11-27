import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { WeekBar } from './week-bar';

const boxes = (container: HTMLElement) => container.querySelectorAll('[aria-hidden="true"] > i');

describe('WeekBar', () => {
  it('compte les séances de la semaine, une case par séance prévue', () => {
    const { container } = render(<WeekBar done={6} planned={10} />);

    expect(screen.getByText('6 séances sur 10')).toBeInTheDocument();
    expect(boxes(container)).toHaveLength(10);
    expect(container.querySelectorAll('.bg-accent')).toHaveLength(6);
  });

  it('remplit la barre et le dit quand on fait plus que prévu', () => {
    const { container } = render(<WeekBar done={11} planned={10} />);

    expect(screen.getByText('11 séances sur 10')).toBeInTheDocument();
    expect(boxes(container)).toHaveLength(11);
    expect(container.querySelectorAll('.bg-accent')).toHaveLength(11);
  });
});
