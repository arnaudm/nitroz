import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { Question } from '../types';
import { AnswerField } from './answer-field';

const question: Question = {
  ref: 'M01-f1-ex1-a',
  kind: 'text',
  required: true,
  label: 'a) (−7) + 3 =',
  math: false,
};

describe('AnswerField', () => {
  it('part de la largeur prévue pour la réponse', () => {
    render(<AnswerField question={{ ...question, width: 6 }} value="" onChange={() => {}} />);

    expect(screen.getByRole('textbox').style.getPropertyValue('--w')).toBe('6ch');
  });

  it('grandit avec ce qui est tapé', () => {
    render(<AnswerField question={question} value="-1234" onChange={() => {}} />);

    expect(screen.getByRole('textbox')).toHaveAttribute('size', '5');
  });
});
