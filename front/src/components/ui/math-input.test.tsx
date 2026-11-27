import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { MathInput } from './math-input';

// jsdom ne charge pas MathLive : le champ reste un élément simple, dont on lit `value`
vi.mock('mathlive', () => ({ MathfieldElement: {} }));

type Field = HTMLElement & { value: string; readOnly: boolean };

describe('MathInput', () => {
  it('montre la réponse gardée et rend ce que l’élève tape, en LaTeX', async () => {
    const changes: string[] = [];
    render(<MathInput value="x^2" onChange={(v) => changes.push(v)} label="a) (x+3)(x+4) =" />);

    const field = screen.getByLabelText('a) (x+3)(x+4) =') as Field;
    expect(field.tagName).toBe('MATH-FIELD');
    await waitFor(() => expect(field.value).toBe('x^2'));
    expect(field).toHaveAttribute('math-virtual-keyboard-policy', 'manual');

    field.value = 'x^2+7x+12';
    fireEvent(field, new Event('input', { bubbles: true }));

    expect(changes).toEqual(['x^2+7x+12']);
  });

  it('se lit sans se changer une fois corrigé', async () => {
    render(<MathInput value="7x" onChange={() => {}} label="Réduire" readOnly state="ok" />);

    const field = screen.getByLabelText('Réduire') as Field;
    await waitFor(() => expect(field.readOnly).toBe(true));
    expect(field).toHaveAttribute('data-etat', 'ok');
  });
});
