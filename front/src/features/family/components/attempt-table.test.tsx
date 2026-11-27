import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { AttemptTable } from './attempt-table';

const answer = (value: string | number[], ref = 'q') => ({
  ref,
  label: 'Question',
  value,
  correct: true,
  gradedBy: 'rule' as const,
  aiFeedback: null,
});

describe('AttemptTable', () => {
  it('affiche une expression du clavier de maths comme dans le cahier, le texte tel quel', () => {
    const { container } = render(
      <AttemptTable
        answers={[answer('x^{2}+7x+12', 'a'), answer('deux fois plus', 'b'), answer([0, 2], 'c')]}
      />,
    );

    expect(container.querySelector('.katex')).not.toBeNull();
    expect(screen.getByText('deux fois plus')).toBeInTheDocument();
    expect(screen.getByText('Cases cochées : 1, 3')).toBeInTheDocument();
  });
});
